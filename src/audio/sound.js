/**
 * @file Everything a game lets you hear: music, effects and Pip's voice, all made
 * by code. It owns the AudioContext.
 *
 * - Nothing is created before the first tap (`unlock`), and nothing while muted.
 * - Muted, hidden or suspended: the context sleeps and no sound is scheduled.
 * - While the context is not running, effects are dropped: planned on a clock
 *   that stands still, they would all sound together when it wakes. One line of
 *   Pip is kept for a moment instead, and one effect that answers a tap
 *   (`keep`), since that tap is often what wakes it.
 * - Pip takes turns with the effects that tell something: his line is held for
 *   a moment and starts when that effect has ended. Stepping back, a button, a
 *   new screen, muting, hiding and reading aloud drop a line that still waits.
 * - iOS does not accept `pointerdown` as the gesture that may start sound for a
 *   finger. So while the context is not running, a finished tap or a key press
 *   wakes it here; so it does after a phone call ('interrupted').
 * - A context that says "running" while its clock stands still is shaken awake
 *   (clock-watch.js).
 * - `close` is for leaving the game for good: nothing sounds after it.
 *
 * A game gives its themes (music/themes.js of its own), its book of effects
 * (effects.js) and the volumes it starts with.
 */

import { MusicEngine } from './music/engine.js';
import { createSequencer, advanceSequencer, VoiceBudget, SCHEDULER_INTERVAL_MS, LOOKAHEAD_S } from './music/sequencer.js';
import { hashSeed, mulberry32 } from './music/theory.js';
import { createEffects, planLength, playEffect } from './effects.js';
import { createClockWatch } from './clock-watch.js';
import { createPipTurns, WAIT_MS } from './pip-turns.js';
import { buildGraph, busGains, mergeVolumes, DUCK_UNDER_SPEECH, MUSIC_CUTOFF_HZ, SPEECH_CUTOFF_HZ } from './mixer.js';
import { speechBus } from './speech-bus.js';

const SFX_VOICE_CAP = 12;
/** Notes of the music are built only this long after the last sign of movement. */
const STILL_AFTER_MS = 2000;
const SAME_SOUND_GAP_S = 0.05; // the same note twice at once would only cancel or clip
const SLEEP_AFTER_MUTE_MS = 100;
/** A call (effects.js) this soon after another would talk over it, and is left out. */
const CALL_GAP_S = 0.25;
/** A kept effect starts this much later, so that the mix has faded in again. */
const WAKE_LEAD_S = 0.12;
/** After a silence this long the music starts its tune again instead of going on. */
const PAUSE_MS = 2000;
const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];
/** How fast a sound on a channel of one fades when the next one ends it (a time constant, in seconds). */
const CHANNEL_FADE_S = 0.06;
/** A button, or Step back, ends what Pip was about to say. */
const HUSHES = Object.freeze(['button', 'undo']);

/**
 * @typedef {{
 *   unlock(): void,
 *   setMuted(muted: boolean): void,
 *   setVolumes(volumes: { master?: number, music?: number, sfx?: number }): void,
 *   scene(name: any): void,
 *   sfx(name: string, detail?: { keep?: boolean, then?: { text: string, mood?: string }, [field: string]: any }): void,
 *   pipSay(text: string, mood?: string): void,
 *   suspend(): void,
 *   resume(): void,
 *   close(): void,
 * }} Sound
 */

/**
 * @param {{
 *   themes: Readonly<Record<string, any>>,
 *   themeForScene: (scene: any) => string,
 *   sounds: Readonly<Record<string, import('./effects.js').Sound>>,
 *   volumes: { master: number, music: number, sfx: number },
 *   hushes?: readonly string[],
 *   sfxRoom?: number,
 *   pipWait?: number,
 *   createMusic?: (ctx: any, graph: any, options: { themes: any, seed: number, now: () => number }) => MusicEngine,
 *   env?: { window?: any, document?: any, seed?: number, now?: () => number },
 * }} game `themes` by id, with a `menu` among them, and which one each scene plays;
 *   `sounds`: the book of effects; `volumes`: where the sliders start; `hushes`: the
 *   effects that end what Pip was about to say; `sfxRoom`: see mixer.js;
 *   `pipWait`: the longest (s) Pip waits for an effect that tells something (2.5);
 *   `createMusic`: a music engine of the game's own on top of this one. `env` is
 *   for tests; its `now` is a clock in milliseconds that runs while the audio
 *   clock does not.
 * @returns {Sound}
 */
export function createSound({
  themes, themeForScene, sounds, volumes: startVolumes, hushes = HUSHES, sfxRoom, pipWait,
  createMusic = (ctx, graph, options) => new MusicEngine(ctx, graph, options), env = {},
}) {
  const win = env.window ?? (typeof window !== 'undefined' ? window : null);
  const doc = env.document ?? (typeof document !== 'undefined' ? document : null);
  const seed = env.seed ?? (Date.now() >>> 0);
  const now = env.now ?? (() => win?.performance?.now() ?? Date.now());
  const { soundOf, effectPlan } = createEffects(sounds);
  const endsLine = new Set(hushes);

  let ctx = null;
  let graph = null;
  let engine = null;
  let timer = null;
  let sleepTimer = null;
  let unlocked = false;
  let muted = false;
  let suspended = false;
  let closed = false;
  let speaking = false;
  let volumes = { ...startVolumes };
  let scene = 'menu';
  let waitingSound = null;
  /** The audio clock at which the last effect that tells something ends. */
  let tellingUntil = 0;
  /** When the music last got a step, by the clock that also runs while audio does not. */
  let playedAt = null;
  /** Until when something on screen may still be moving. */
  let movingUntil = 0;

  const sequencer = createSequencer(0);
  const budget = new VoiceBudget(SFX_VOICE_CAP, 2);
  const rng = mulberry32(hashSeed(seed, 'sfx'));
  const lastPlayed = new Map();
  let calledAt = -Infinity;
  /** When the last of each sound that plays apart starts. */
  const lastStart = new Map();
  /** The gain that the sound now on each channel goes through. */
  const channels = new Map();

  const audible = () => !muted && !suspended && !doc?.hidden;
  const theme = () => themes[engine?.themeId ?? themeForScene(scene)];
  const moving = () => { movingUntil = now() + STILL_AFTER_MS; };
  const watch = createClockWatch(now, () => Boolean(ctx) && audible(), () => wake());
  const pip = createPipTurns({
    win,
    now,
    context: () => ctx,
    output: () => graph.sfx,
    quiet: () => !audible() || speaking,
    telling: () => tellingUntil,
    dip: (to) => dip(to),
    wait: pipWait,
  });

  /** Wake the context. On iOS only a call from a gesture is sure to work. */
  function wake() {
    ctx.resume?.()?.then(() => {
      if (!ctx || !audible()) return;
      sequencer.nextTime = 0;
      playWaiting();
    })?.catch?.(() => {});
  }

  /** End the sound that is on a channel, without a click. */
  function silence(channel) {
    channels.get(channel)?.gain.setTargetAtTime(0, ctx.currentTime, CHANNEL_FADE_S);
    channels.delete(channel);
  }

  /** Where an effect plays: one on a channel gets a gain of its own, so that it can be cut off. */
  function outputFor(sound) {
    if (!sound.channel) return graph.sfx;
    silence(sound.channel);
    const gain = ctx.createGain();
    gain.connect(graph.sfx);
    channels.set(sound.channel, gain);
    return gain;
  }

  /** One effect, and after it Pip's line if it has one (`detail.then`). */
  function play(name, detail, lead = 0.005) {
    const sound = soundOf(name);
    const at = ctx.currentTime;
    const key = sound.by ? `${name}-${detail[sound.by] ?? ''}` : name;
    // A channel's next sound is never the same one twice: it ends the one before.
    if (!sound.channel && at - (lastPlayed.get(key) ?? -Infinity) < (sound.gap ?? SAME_SOUND_GAP_S)) return;
    lastPlayed.set(key, at);
    let start = at + lead + (sound.lead ?? 0);
    if (sound.apart) {
      start = Math.max(start, (lastStart.get(name) ?? -Infinity) + sound.apart);
      lastStart.set(name, start);
    }
    const call = Boolean(sound.call?.(detail)) && at - calledAt >= CALL_GAP_S;
    if (call) calledAt = at;
    const plan = effectPlan(name, theme(), rng, detail, { call });
    playEffect(ctx, outputFor(sound), plan, start, budget);
    if (sound.telling) tellingUntil = Math.max(tellingUntil, start + planLength(plan));
    if (sound.dip) dip(sound.dip);
    if (detail.then && !speaking) pip.say(detail.then.text, detail.then.mood ?? 'talk', start - at + planLength(plan));
  }

  /** What came while the context slept, once, and only if it is still fresh. */
  function playWaiting() {
    if (ctx.state !== 'running') return;
    const sound = waitingSound;
    const line = pip.takeWaiting();
    waitingSound = null;
    const fresh = (kept) => kept && now() <= kept.until && audible();
    if (fresh(sound)) play(sound.name, sound.detail, WAKE_LEAD_S);
    if (fresh(line) && !speaking) pip.say(line.text, line.mood);
  }

  const forget = () => {
    waitingSound = null;
    pip.hush();
  };

  function tick() {
    if (!ctx) return;
    watch.look(ctx);
    playWaiting();
    if (playedAt !== null && now() - playedAt > PAUSE_MS) engine.restart();
    advanceSequencer(sequencer, ctx.currentTime, {
      onStep: (step, time) => {
        playedAt = now();
        engine.onStep(step, time);
      },
      stepSeconds: () => engine.stepSeconds(),
      lookahead: LOOKAHEAD_S,
      running: ctx.state === 'running',
      hidden: !audible(),
      // Music nobody can hear is not composed either.
      muted: !(volumes.master > 0 && volumes.music > 0),
    });
  }

  /** The timer's own turn: the music, then, while nothing moves, a bit of the room or of a note. */
  function beat() {
    tick();
    if (!ctx || ctx.state !== 'running' || now() < movingUntil || volumes.master <= 0) return;
    graph.fillRoom();
    if (volumes.music > 0) engine.build();
  }

  function stopMusic() {
    if (timer !== null) win.clearInterval(timer);
    timer = null;
    sequencer.nextTime = 0; // start fresh later, without catching up
  }

  function clearSleep() {
    if (sleepTimer !== null) win.clearTimeout(sleepTimer);
    sleepTimer = null;
  }

  function sleep() {
    clearSleep();
    if (ctx && ctx.state !== 'closed') ctx.suspend?.()?.catch?.(() => {});
  }

  function applyGains(immediate = false) {
    if (!ctx) return;
    const gains = busGains(volumes, muted);
    const targets = [
      [graph.master.gain, gains.master],
      [graph.music.gain, gains.music * (speaking ? DUCK_UNDER_SPEECH : 1)],
      [graph.sfx.gain, gains.sfx],
    ];
    for (const [param, value] of targets) {
      if (immediate) param.value = value;
      else param.setTargetAtTime(value, ctx.currentTime, 0.05);
    }
    graph.musicFilter.frequency.setTargetAtTime(speaking ? SPEECH_CUTOFF_HZ : MUSIC_CUTOFF_HZ, ctx.currentTime, 0.12);
  }

  /** Bring the context up to date with what the player should hear now. */
  function update() {
    if (closed || !unlocked || !audible()) return;
    clearSleep();
    if (!ctx && !create()) return;
    if (ctx.state !== 'running') wake();
    if (timer === null) {
      watch.begin();
      timer = win.setInterval(beat, SCHEDULER_INTERVAL_MS);
      tick();
    }
  }

  function create() {
    const Context = win?.AudioContext || win?.webkitAudioContext;
    if (!Context) return false;
    try {
      ctx = new Context();
    } catch {
      return false;
    }
    // The room comes later: making it here would hold up the picture at the first tap.
    graph = buildGraph(ctx, { later: true, sfxRoom });
    engine = createMusic(ctx, graph, { themes, seed, now });
    engine.setTheme(themeForScene(scene));
    applyGains(true);
    for (const type of GESTURES) win.addEventListener?.(type, onGesture, true);
    return true;
  }

  function onGesture() {
    if (ctx && ctx.state !== 'running') update();
  }

  /** The music steps back: how far, and for how long (s). @param {[number, number]} to */
  function dip([depth, hold]) {
    const gain = graph.duck.gain;
    const at = ctx.currentTime;
    gain.cancelScheduledValues(at);
    gain.setTargetAtTime(depth, at, 0.02);
    gain.setTargetAtTime(1, at + hold, 0.22);
  }

  const unhear = speechBus.onChange((next) => {
    speaking = next;
    if (speaking) pip.hush();
    applyGains();
  });

  return {
    unlock() {
      if (!unlocked) moving(); // the first tap opens a screen
      unlocked = true;
      update();
    },
    setMuted(next) {
      muted = Boolean(next);
      applyGains();
      if (!muted) return update();
      // Off means off: also for a line the device voice is reading.
      speechBus.stop();
      forget();
      stopMusic();
      clearSleep();
      // A moment for the fade, so muting does not click.
      if (ctx) sleepTimer = win.setTimeout(sleep, SLEEP_AFTER_MUTE_MS);
    },
    setVolumes(next) {
      volumes = mergeVolumes(volumes, next);
      applyGains();
    },
    /** The music changes at the next bar line, with a crossfade. */
    scene(name) {
      pip.hush(); // what Pip was about to say belongs to the screen before
      scene = name;
      moving(); // a screen or a level comes in
      engine?.setTheme(themeForScene(name));
      applyGains();
    },
    sfx(name, detail = {}) {
      moving(); // most sounds come with something that moves
      if (endsLine.has(name)) pip.hush();
      const sound = soundOf(name);
      if (!ctx || !audible() || !sound) return;
      if (ctx.state !== 'running') {
        if (detail.keep) waitingSound = { name, detail, until: now() + WAIT_MS };
        return;
      }
      if (sound.cuts) silence(sound.cuts);
      play(name, detail);
    },
    /** Pip's chirps for a line. Silent while the device voice reads. */
    pipSay(text, mood = 'talk') {
      if (!ctx || !audible() || speaking) return;
      pip.ask(text, mood);
    },
    suspend() {
      suspended = true;
      forget();
      stopMusic();
      speechBus.stop();
      sleep();
    },
    resume() {
      suspended = false;
      update();
    },
    /** For good, when the game is left: the sound stops and its AudioContext is closed. */
    close() {
      if (closed) return;
      closed = true;
      speechBus.stop();
      unhear();
      forget();
      stopMusic();
      clearSleep();
      for (const type of GESTURES) win?.removeEventListener?.(type, onGesture, true);
      channels.clear();
      ctx?.close?.()?.catch?.(() => {});
      ctx = null;
      graph = null;
      engine = null;
    },
  };
}
