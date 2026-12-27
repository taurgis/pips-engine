// MusicEngine: turns the pure composer output into scheduled Web Audio voices.
// It owns the "song" state (current theme, bar counter, a bus per song, voice
// budget, the built notes) but no timers: sound.js drives it by calling
// onStep(step, time) from the lookahead sequencer, and build() when nothing on
// screen moves. How loud each layer is comes from the theme.
//
// A note plays from its built buffer (bank.js). Until that instrument is built,
// the live voice of voices.js plays it, so the first tap never waits.
//
// The themes are the game's own, and so is what it wants to do differently: an
// instrument more (`instruments`), a theme dressed up (`dress`), notes held beside
// those of the theme that plays (`beside`), and, in a class that extends this one,
// how loud a layer is (`levelOf`), on which bar a new song begins (`startBar`) and
// what goes on beside the song (`everyStep`).

import { composeBar, stepsPerBar } from './composer.js';
import { madeSwell, madeTouch } from './generate.js';
import { stepSecondsFor, VoiceBudget } from './sequencer.js';
import { playVoice, soundingLength } from './voices.js';
import { createBank, INSTRUMENT_OF, isHard } from './bank.js';
import { padApart } from './instruments.js';
import { hashSeed, mulberry32, midiToFrequency } from './theory.js';

/** A song has many layers, and built notes, which cost little, ring on under each other. */
const VOICE_CAP = 24;
/** A theme without a written tune has fewer of them. */
const MADE_VOICE_CAP = 16;
/**
 * A new song starts at full level on its own first beat, so its first note is
 * heard; the old one dies with this time constant and is dropped after a while.
 */
const FADE_OUT_S = 0.14;
const DROP_AFTER_S = 1.2;
const PRIORITY_LAYERS = new Set(['melody', 'bass']);
// How loud a built note plays for a given velocity: about as loud as the live voice it replaces.
const SAMPLE_TRIM = Object.freeze({
  kalimba: 0.62, marimba: 0.62, celesta: 0.34, felt: 0.5, pizz: 0.5, bass: 0.6, flute: 0.4, clarinet: 0.4, organ: 0.36,
  pad: 0.17, brush: 0.17, wood: 0.16,
});
// Where each instrument sits (-1 left, 1 right) and how far apart its low and high notes lie.
const SEATS = Object.freeze({
  kalimba: [0.08, 0.22], marimba: [-0.1, 0.22], celesta: [0.24, 0.22], felt: [-0.05, 0.25], pizz: [0.26, 0.2],
  bass: [0, 0], flute: [-0.12, 0.08], clarinet: [-0.24, 0.08], organ: [0.08, 0.12], brush: [-0.32, 0.12], wood: [0.36, 0.12],
});
// Instruments whose note ends when it is let go, with the time that takes (s).
// The rest is struck or plucked and rings on by itself, under the next note.
const RELEASE = Object.freeze({ flute: 0.09, clarinet: 0.09, organ: 0.09, felt: 0.22, bass: 0.15 });
// The live voices, through the same compressor and bus as the built notes, are this much too loud.
const LIVE_TRIM = 0.45;
/** The tune comes a hair before the rest, so it is heard as the tune. */
const LEAD_S = 0.008;
/**
 * Softer notes are also duller. Each seat has three tones (Hz), shared by all its notes, because a filter for every
 * note costs a slow tablet too much. How hard a note is played says which, and chance moves it by up to half a tone,
 * so that a repeated note seldom sounds the same twice.
 */
const TONES = Object.freeze([3400, 5400, 8600]);
const toneFor = (played, chance) => Math.max(0, Math.min(2, Math.round(3.1 * played - 0.7 + (chance - 0.5))));
/** What has a tone of its own: no bass, no pad and nothing without a pitch. */
const TONED = new Set(['melody', 'arp', 'counter', 'keys', 'bell']);
/** Nobody keeps time like a clock: each layer wanders about the beat, slowly and by a few thousandths of a second. */
const WANDER_S = 0.0035;
const WANDER_KEEPS = 0.9;

export class MusicEngine {
  /**
   * @param {any} ctx AudioContext / OfflineAudioContext
   * @param {{ music: AudioNode, musicIn?: AudioNode, reverbSend?: GainNode }} graph destination for song buses
   * @param {{
   *   themes: Readonly<Record<string, any>>,
   *   seed?: number,
   *   now?: () => number,
   *   dress?: (theme: any) => any,
   *   instruments?: Readonly<Record<string, import('./instruments.js').Instrument>>,
   *   beside?: (theme: any) => any[],
   * }} options `themes` each under its own `id`, with a `menu` among them; `now` (ms) measures the
   *   building; `dress` gives the theme as it is played now, the same object for as
   *   long as nothing about it changes (a change starts at the next bar line);
   *   `instruments` that a theme may name besides those of instruments.js; `beside`
   *   the themes whose built notes are held together with those of the one given
   */
  constructor(ctx, graph, { themes, seed = 1, now, dress = (theme) => theme, instruments = {}, beside = () => [] }) {
    this.ctx = ctx;
    this.graph = graph;
    this.themes = themes;
    this.dress = dress;
    this.instruments = instruments;
    this.beside = beside;
    this.seed = seed >>> 0;
    this.rng = mulberry32(hashSeed(this.seed, 'engine'));
    this.budget = new VoiceBudget(VOICE_CAP, 3);
    this.bank = createBank(ctx, { ...(now && { now }), instruments });
    this.song = null;
    this.pendingTheme = null;
    this.restarting = false;
    this.songCount = 0;
    this.retired = [];
    /** How far each layer is from the beat now (s). */
    this.wander = {};
    this.bar = null;
  }

  /** Request a theme; it starts at the next bar line (or immediately if nothing plays yet). */
  setTheme(id) {
    if (!this.themes[id]) return;
    this.pendingTheme = this.song && this.song.theme.id === id ? null : id;
  }

  /**
   * After a silence: a theme with a tune starts again with its question at bar 1
   * instead of going on in the middle of a bar. One without just goes on.
   */
  restart() {
    this.restarting = Boolean(this.song);
  }

  /** The theme that is sounding now, or will start next. */
  get themeId() {
    return this.song ? this.song.theme.id : this.pendingTheme;
  }

  /** Seconds per step of the song that is (or will be) playing. */
  stepSeconds() {
    const id = this.themeId;
    return stepSecondsFor((this.themes[id] || this.themes.menu).bpm);
  }

  /** A little of the work on the notes of the theme that plays. Cheap when all is built. */
  build() {
    this.bank.work();
  }

  /** All notes of a theme at once, for tools and tests that do not run in real time. */
  prepare(themeId = this.themeId || 'menu') {
    const theme = this.dress(this.themes[themeId]);
    this.bank.use(theme, this.beside(theme));
    this.bank.buildAll();
  }

  /** How loud a layer of the song that plays is now, 0 to 1, on top of the theme's own weight. */
  levelOf(_layer) {
    return 1;
  }

  /** The bar of the tune on which a song that takes over begins: the first one. */
  startBar(_theme, _step) {
    return 0;
  }

  /** Called on every step of the song that plays, after its bar is written and before its notes are put down. */
  everyStep(_theme, _songStep, _time) {}

  _startSong(themeId, step, time) {
    const ctx = this.ctx;
    const theme = this.dress(this.themes[themeId]);
    const startStep = step - this.startBar(theme, step) * stepsPerBar(theme);
    const bus = ctx.createGain();
    bus.connect(this.graph.musicIn || this.graph.music);
    bus.gain.setValueAtTime(1, time);
    if (this.song) {
      const old = this.song.bus;
      old.gain.setValueAtTime(1, time);
      old.gain.setTargetAtTime(0, time, FADE_OUT_S);
      this.retired.push({ bus: old, end: time + DROP_AFTER_S });
    }
    if (this.graph.reverbSend) this.graph.reverbSend.gain.setTargetAtTime(theme.reverb, time, 0.4);
    this.songCount++;
    const seed = hashSeed(this.seed, themeId, this.songCount);
    const live = ctx.createGain();
    live.gain.value = LIVE_TRIM;
    live.connect(bus);
    this.song = { theme, seed, startStep, bus, live, planCache: new Map(), seats: new Map(), sides: 0 };
    this.budget.cap = theme.song ? VOICE_CAP : MADE_VOICE_CAP;
    this.bank.use(theme, this.beside(theme));
    this.bar = null;
  }

  _pruneRetired() {
    const now = this.ctx.currentTime;
    let write = 0;
    for (let i = 0; i < this.retired.length; i++) {
      const item = this.retired[i];
      if (item.end < now) item.bus.disconnect();
      else this.retired[write++] = item;
    }
    this.retired.length = write;
  }

  /** Called by the sequencer for every 16th-note step, `time` is on the audio clock. */
  onStep(step, time) {
    if (!this.song) {
      this._startSong(this.pendingTheme || 'menu', step, time);
      this.pendingTheme = null;
    }
    let songStep = step - this.song.startStep;
    const wanted = this.pendingTheme || this.song.theme.id;
    const barLine = songStep % stepsPerBar(this.song.theme) === 0;
    // A change waits for the bar line; after a silence there is none to wait for.
    const again = this.restarting && Boolean(this.pendingTheme || this.song.theme.song);
    if (again || (barLine && this.dress(this.themes[wanted]) !== this.song.theme)) {
      this._startSong(wanted, step, time);
      this.pendingTheme = null;
      songStep = step - this.song.startStep;
    }
    this.restarting = false;
    const song = this.song;
    const theme = song.theme;
    const stepInBar = songStep % stepsPerBar(theme);
    if (stepInBar === 0) {
      this.bar = composeBar(theme, song.seed, songStep / stepsPerBar(theme), song.planCache);
      if (this.retired.length) this._pruneRetired();
    }
    this.everyStep(theme, songStep, time);
    const events = this.bar.byStep[stepInBar];
    if (!events.length) return;
    const stepSeconds = stepSecondsFor(theme.bpm);
    const swing = stepInBar % 4 === 2 ? theme.swing * stepSeconds : 0;
    const swell = theme.song ? 1 : madeSwell(this.bar.barInPhrase, stepInBar / stepsPerBar(theme));
    for (let i = 0; i < events.length; i++) this._play(events[i], time + swing, stepSeconds, swell);
  }

  /** One of the tones of a seat, made once per song. */
  _toned(instrument, side, tone) {
    const { seats } = this.song;
    const key = `${instrument}${side}:${tone}`;
    let filter = seats.get(key);
    if (!filter) {
      filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.3;
      filter.frequency.value = TONES[tone];
      filter.connect(this._seat(instrument, side));
      seats.set(key, filter);
    }
    return filter;
  }

  /** A fixed place per instrument and side, made once per song. */
  _seat(instrument, side) {
    const { seats, bus } = this.song;
    const key = `${instrument}${side}`;
    let seat = seats.get(key);
    if (!seat) {
      seat = bus;
      if (this.ctx.createStereoPanner) {
        const [middle, width] = this.instruments[instrument]?.seat ?? SEATS[instrument];
        seat = this.ctx.createStereoPanner();
        seat.pan.value = middle + side * width;
        seat.connect(bus);
      }
      seats.set(key, seat);
    }
    return seat;
  }

  /**
   * One built note of `dur` seconds: a blown or damped one is let go then, a
   * struck one rings on. Returns false when the instrument is not built yet.
   * `out`: where it goes, instead of its seat in the song.
   */
  _sample({ voice, layer, side, vel: played }, midi, start, dur, vel, cents, priority, out = null) {
    const own = this.instruments[voice];
    const instrument = own ? voice : INSTRUMENT_OF[voice];
    const note = this.bank.get(instrument, midi || 60, isHard(instrument, layer));
    if (!note) return false;
    const rate = note.rate * 2 ** (cents / 1200);
    const peak = vel * (own?.trim ?? SAMPLE_TRIM[instrument]);
    const pad = instrument === 'pad';
    const release = RELEASE[instrument];
    let end = pad ? start + dur : start + note.buffer.length / note.buffer.sampleRate / rate;
    if (release) {
      // A repeating buffer sounds as long as it is held; another one may die first.
      const letGo = start + dur + release * 2.5;
      end = note.loop ? letGo : Math.min(end, letGo);
    }
    if (!this.budget.acquire(start, end, priority)) return true;
    const gain = this.ctx.createGain();
    if (pad) {
      // The pad swells and fades, as the live one does.
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + Math.min(0.5, dur * 0.3));
      gain.gain.setValueAtTime(peak, Math.max(start + 0.6, end - 0.6));
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
    } else {
      gain.gain.setValueAtTime(peak, start);
      if (release && start + dur < end) gain.gain.setTargetAtTime(0, start + dur, release / 2.5);
    }
    const source = this._source(note, rate, start, end, 0);
    if (pad && !out) {
      // The same loop left and right, a sixth of a wave apart: wide on two speakers, whole on one.
      const both = this.ctx.createChannelMerger(2);
      source.connect(both, 0, 0);
      this._source(note, rate, start, end, padApart(midiToFrequency(midi) / note.rate)).connect(both, 0, 1);
      both.connect(gain);
      gain.connect(this.song.bus);
      return true;
    }
    source.connect(gain);
    const at = (side ?? (midi || this.song.sides++) % 2) ? 1 : -1;
    gain.connect(out ?? (TONED.has(layer) ? this._toned(instrument, at, toneFor(played, this.rng())) : this._seat(instrument, at)));
    return true;
  }

  /** The buffer of a built note, playing from `start` to `end`; a loop may begin `offset` seconds on. */
  _source(note, rate, start, end, offset) {
    const source = this.ctx.createBufferSource();
    source.buffer = note.buffer;
    if (note.loop) {
      source.loop = true;
      [source.loopStart, source.loopEnd] = note.loop;
    }
    source.playbackRate.value = rate;
    source.start(start, offset);
    source.stop(end);
    return source;
  }

  _play(event, at, stepSeconds, swell) {
    const weight = this.song.theme.layers[event.layer] * this.levelOf(event.layer);
    if (!(weight > 0.03)) return;
    const rng = this.rng;
    // A song has written its swell, accents and balance into its notes already.
    const written = Boolean(this.song.theme.song);
    const composed = event.vel * weight;
    const vel = (written ? composed : madeTouch(event, composed, swell)) * (0.94 + rng() * 0.12);
    // What is made up wanders twice as far.
    const drift = (this.wander[event.layer] ?? 0) * WANDER_KEEPS + (rng() - 0.5) * (written ? WANDER_S : WANDER_S * 2);
    this.wander[event.layer] = drift;
    const humanize = event.layer === 'bass' ? 0 : drift;
    const lead = event.layer === 'melody' ? LEAD_S : 0;
    const start = Math.max(this.ctx.currentTime, at + (event.off || 0) + humanize - lead);
    const variation = { detune: (rng() - 0.5) * 10, bright: 0.9 + rng() * 0.2 };
    const dest = this.song.live;
    const dur = event.dur * stepSeconds;
    const priority = PRIORITY_LAYERS.has(event.layer);
    if (event.voice === 'pad') {
      const tones = event.tones || [event.midi];
      const length = dur + 0.35;
      for (let i = 0; i < tones.length; i++) {
        if (this._sample(event, tones[i], start, length, vel, variation.detune, false)) continue;
        if (!this.budget.acquire(start, start + length, false)) continue;
        playVoice(this.ctx, 'pad', dest, midiToFrequency(tones[i]), start, length, vel, variation);
      }
      return;
    }
    // A built note has its own colour, so it needs only half of the jitter in pitch.
    if (this._sample(event, event.midi, start, dur, vel, variation.detune * 0.5, priority)) return;
    const voice = this.instruments[event.voice]?.standIn ?? event.voice;
    if (!this.budget.acquire(start, start + soundingLength(voice, dur), priority)) return;
    playVoice(this.ctx, voice, dest, event.midi ? midiToFrequency(event.midi) : 0, start, dur, vel, variation);
  }
}
