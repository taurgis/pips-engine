/**
 * Runs in the page: the game's own `createAudio()` on an OfflineAudioContext,
 * through a set script of taps, scenes and lines. Time and timers are made up, so
 * that two runs do the same at the same sample, and what would be heard is
 * returned as the samples and the level of every second.
 */

const RATE = 44100;
const STEP_S = 0.025;
/** How long each scene plays with nothing else going on: long enough for its notes to be built. */
const SCENE_S = 10;
/** A theme without a written tune is made up as it goes: long enough for some phrases of it. */
const MADE_SCENE_S = 60;
/** What a sound may be asked with; a game reads the fields that are its own. */
const DETAILS = [
  {}, { kind: 'wood' }, { kind: 'iron' }, { kind: 'float' }, { keep: true },
  { color: 'blue', side: 1, nth: 2, of: 3 }, { color: 'red', side: 2, nth: 3, of: 3 },
  { kind: 'robot' }, { kind: 'jack' }, { count: 2, total: 8 },
];
const LINES = [
  ['Tik een zeester aan, dan een gat.', 'talk'],
  ['De octopus is vrij!', 'cheer'],
  ['Zo lukt het niet meer. Een stap terug!', 'oops'],
];

/** What happens when, in seconds: the scenes alone, then every sound, then the rest and what the game adds. */
function script({ audio, names, scenes, speechBus, more }) {
  const events = [];
  // A game names its sliders' setter either way.
  const mix = (volumes) => (audio.setVolumes ?? audio.setMix).call(audio, volumes);
  const at = (time, run) => events.push({ time, run });
  at(0.1, () => audio.unlock());
  let t = 0.5;
  for (const { scene, made } of scenes) {
    at(t, () => audio.scene(scene));
    t += made ? MADE_SCENE_S : SCENE_S;
  }
  let call = 0;
  for (const name of names) {
    for (const detail of DETAILS) {
      at(t, () => audio.sfx(name, detail));
      t += 0.3;
      if (++call % 17 === 0) {
        const [text, mood] = LINES[call % LINES.length];
        at(t, () => audio.pipSay(text, mood));
        t += 1.2;
      }
    }
  }
  t += 2;
  // Effects alone, one cut short by another and by stepping back.
  at(t, () => mix({ music: 0 }));
  for (const name of names) {
    const then = { then: { text: LINES[1][0], mood: 'cheer' } };
    at(t + 0.5, () => audio.sfx(name));
    at(t + 0.65, () => audio.sfx('undo'));
    at(t + 0.7, () => audio.sfx(name, then));
    at(t + 0.72, () => audio.pipSay(LINES[0][0]));
    t += 1.6;
  }
  t += 2;
  const then = (gap, run) => {
    t += gap;
    at(t, run);
  };
  then(0, () => mix({ music: 1 }));
  then(3, () => speechBus.set(true));
  then(0.5, () => audio.pipSay(LINES[0][0]));
  then(2, () => speechBus.set(false));
  then(3, () => audio.setMuted(true));
  then(1, () => audio.setMuted(false));
  then(4, () => audio.setMuted(true));
  then(5, () => audio.setMuted(false));
  then(4, () => audio.suspend());
  then(3, () => audio.resume());
  then(3, () => mix({ master: 0.5, sfx: 0.4 }));
  then(3, () => mix({ master: 1, sfx: 1, music: 0.6 }));
  then(2, () => audio.scene('nowhere'));
  // Two who call one right after the other.
  for (const name of names) {
    then(0.5, () => audio.sfx(name, { kind: 'robot' }));
    then(0.1, () => audio.sfx(name, { kind: 'duck' }));
  }
  // What is made up goes on after a silence.
  for (const { scene } of scenes.filter(({ made }) => made)) {
    then(2, () => audio.scene(scene));
    then(8, () => audio.setMuted(true));
    then(3, () => audio.setMuted(false));
    then(8, () => {});
  }
  more?.({ audio, then, speechBus });
  return { events, seconds: Math.ceil(t + 6) };
}

/** Timers on the made-up clock, in the order in which they fall due. */
function clock() {
  const timers = new Map();
  let id = 0;
  const made = { ms: 0 };
  const add = (run, delay, every) => {
    timers.set(++id, { id, run, at: made.ms + Math.max(0, delay), every });
    return id;
  };
  const due = () => [...timers.values()].filter((timer) => timer.at <= made.ms + 1e-6).sort((a, b) => a.at - b.at || a.id - b.id)[0];
  return {
    made,
    window: {
      setTimeout: (run, delay = 0) => add(run, delay, 0),
      clearTimeout: (timer) => timers.delete(timer),
      setInterval: (run, every) => add(run, every, every),
      clearInterval: (timer) => timers.delete(timer),
      addEventListener() {},
      removeEventListener() {},
      performance: { now: () => made.ms },
    },
    run() {
      for (let timer = due(); timer; timer = due()) {
        if (timer.every) timer.at += timer.every;
        else timers.delete(timer.id);
        timer.run();
      }
    },
  };
}

/** The samples as they are, to be carried out of the page. */
function packed(data) {
  const bytes = new Uint8Array(data.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

/**
 * Holds on to every node that the context makes. Chromium else clears away one
 * that has ended at a moment of its own, and what was left of a filter's tail
 * then differs from one render to the next.
 */
function keepNodes(context) {
  const kept = [];
  for (const name of Object.getOwnPropertyNames(BaseAudioContext.prototype)) {
    if (!name.startsWith('create') || name === 'createBuffer' || name === 'createPeriodicWave') continue;
    const make = context[name].bind(context);
    context[name] = (...args) => {
      const node = make(...args);
      kept.push(node);
      return node;
    };
  }
}

/**
 * For every theme a scene that plays it: a game may name its scenes by the theme or by a number.
 */
const scenesOf = (THEMES, themeForScene) => Object.keys(THEMES).map((id) => ({
  scene: [id, ...Array.from({ length: 20 }, (_, i) => i + 1)].find((scene) => themeForScene(scene) === id) ?? id,
  made: !THEMES[id].song,
}));

async function render({ createAudio, SOUND_NAMES, THEMES, themeForScene, speechBus, more }) {
  const time = clock();
  const doc = { hidden: false };
  let ctx = null;
  const audio = createAudio({
    window: { ...time.window, AudioContext: function Context() { return ctx; } },
    document: doc,
    seed: 7,
    now: () => time.made.ms,
  });
  const { events, seconds } = script({ audio, names: [...SOUND_NAMES], scenes: scenesOf(THEMES, themeForScene), speechBus, more });
  ctx = new OfflineAudioContext(2, seconds * RATE, RATE);
  keepNodes(ctx);
  const holdAt = ctx.suspend.bind(ctx);
  const goOn = ctx.resume.bind(ctx);
  // To the game this is a context that runs and takes no notice of being put to sleep.
  Object.defineProperty(ctx, 'state', { get: () => 'running' });
  for (const name of ['resume', 'suspend', 'close']) ctx[name] = () => Promise.resolve();
  let next = 0;
  const problems = [];
  for (let k = 1; k * STEP_S < seconds; k++) {
    holdAt(k * STEP_S).then(() => {
      try {
        time.made.ms = k * STEP_S * 1000;
        while (next < events.length && events[next].time <= k * STEP_S) events[next++].run();
        time.run();
      } catch (error) {
        problems.push(error.stack ?? error.message);
      }
      goOn();
    });
  }
  const sound = await ctx.startRendering();
  if (problems.length) throw new Error(problems[0]);
  const [left, right] = [sound.getChannelData(0), sound.getChannelData(1)];
  const takes = [];
  for (let second = 0; second < seconds; second++) {
    const both = new Float32Array(RATE * 2);
    both.set(left.subarray(second * RATE, (second + 1) * RATE), 0);
    both.set(right.subarray(second * RATE, (second + 1) * RATE), RATE);
    const rms = Math.sqrt(both.reduce((sum, v) => sum + v * v, 0) / both.length);
    takes.push({ samples: packed(both), rms });
  }
  return { takes, events: next };
}

export function listen(game) {
  render(game).then(
    (heard) => { window.heard = heard; },
    (error) => {
      console.error(error.stack ?? String(error));
      window.failed = true;
    },
  );
}
