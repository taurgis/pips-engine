/** The music engine on a made-up theme: what it plays, when it changes, and what a game may bring. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeBar } from '../../src/audio/music/composer.js';
import { MusicEngine } from '../../src/audio/music/engine.js';
import { createBank, notesFor } from '../../src/audio/music/bank.js';
import { renderNote } from '../../src/audio/music/instruments.js';
import { createSequencer, advanceSequencer, stepSecondsFor, VoiceBudget } from '../../src/audio/music/sequencer.js';
import { createReverb, generateImpulse } from '../../src/audio/music/reverb.js';
import { mode } from '../../src/audio/music/partials.js';
import { buildGraph, busGains, mergeVolumes } from '../../src/audio/mixer.js';
import { FakeContext } from '../../testing/fake-audio.js';
import { setup, theme, THEMES, VOLUMES } from './fixture.js';

const BAR = 16;
const step = (id) => stepSecondsFor(THEMES[id].bpm);
const engineOn = (options = {}, id = 'menu', Engine = MusicEngine) => {
  const ctx = new FakeContext({ sampleRate: 11025 });
  const music = ctx.createGain();
  const engine = new Engine(ctx, { music }, { themes: THEMES, seed: 4, ...options });
  engine.setTheme(id);
  let at = 0;
  const run = (count) => {
    for (let i = 0; i < count; i++, at++) engine.onStep(at, 0.1 + at * step(id));
  };
  return { ctx, music, engine, run };
};
const made = (ctx, kind) => ctx.nodes.filter((node) => node.kind === kind).length;

test('the engine plays a theme quietly: two bars stay far below full scale', () => {
  const { ctx, music, run } = engineOn();
  run(2 * BAR);
  const { peak } = ctx.measure(music);
  assert.ok(peak > 0.05 && peak < 0.9, `${peak}`);
  assert.ok(peak * busGains(VOLUMES).music * busGains(VOLUMES).master < 0.3);
});

test('the same seed gives the same music, another seed another', () => {
  const bars = (seed) => JSON.stringify(Array.from({ length: 24 }, (_, i) => composeBar(THEMES.menu, seed, i)));
  assert.equal(bars(11), bars(11));
  assert.notEqual(bars(11), bars(12));
});

test('a new theme starts at the next bar line, and after a silence at once', () => {
  const { engine, run } = engineOn();
  run(1);
  engine.setTheme('place');
  run(1);
  assert.equal(engine.themeId, 'menu');
  run(BAR);
  assert.equal(engine.themeId, 'place');
  const song = engine.song;
  run(3);
  engine.restart();
  run(1);
  assert.notEqual(engine.song, song);
  assert.equal(engine.bar.barIndex, 0);
});

test('a change from four to three quarter time and back falls on a bar line, at full level', () => {
  const waltz = theme('waltz', { beats: 3, tune: THEMES.menu.song.tune.filter(([at]) => at % 16 < 12).map(([at, midi, length]) => [at - Math.floor(at / 16) * 4, midi, Math.min(length, 12 - (at % 16))]) });
  const { engine, run } = engineOn({ themes: { ...THEMES, waltz } });
  const starts = [];
  const start = engine._startSong.bind(engine);
  engine._startSong = (id, at, time) => {
    starts.push([id, at]);
    start(id, at, time);
  };
  run(5);
  engine.setTheme('waltz');
  run(20);
  const old = engine.song.bus;
  engine.setTheme('place');
  run(20);
  assert.deepEqual(starts, [['menu', 0], ['waltz', 16], ['place', 28]]);
  const at = 0.1 + 28 * step('menu');
  assert.equal(engine.song.bus.gain.at(at), 1);
  assert.ok(old.gain.at(at + 0.5) < 0.05, 'and the old one dies quickly');
});

test('a game dresses a theme up: the dressed one plays, from the next bar line', () => {
  const party = { ...THEMES.menu, reverb: 0.5 };
  let feast = false;
  const { engine, run } = engineOn({ dress: (song) => (feast && song === THEMES.menu ? party : song) });
  run(3);
  feast = true;
  run(1);
  assert.equal(engine.song.theme, THEMES.menu);
  run(BAR);
  assert.equal(engine.song.theme, party);
  run(BAR);
  const song = engine.song;
  run(BAR);
  assert.equal(engine.song, song, 'and it stays');
});

test('a game has its own say on how loud a layer is and on which bar a song begins', () => {
  class Own extends MusicEngine {
    levelOf(layer) { return layer === 'melody' ? 0 : 1; }
    startBar() { return 4; }
  }
  const { engine, run } = engineOn({}, 'menu', Own);
  const layers = [];
  const sample = engine._sample.bind(engine);
  engine._sample = (event, ...rest) => {
    layers.push(event.layer);
    return sample(event, ...rest);
  };
  run(2 * BAR);
  assert.equal(engine.bar.barIndex, 5);
  assert.ok(layers.length > 0 && !layers.includes('melody'), [...new Set(layers)].join());
});

test('a theme may be arranged by the game, with notes of the range it names', () => {
  const event = { step: 0, layer: 'melody', voice: 'marimba', midi: 72, dur: 4, vel: 0.5, off: 0 };
  const byStep = Array.from({ length: BAR }, (_, i) => (i ? [] : [event]));
  const asked = [];
  const own = theme('own', {
    arrange: (_theme, seed, index) => { asked.push([seed, index]); return { half: 0, bars: [byStep, byStep, byStep, byStep] }; },
    ranges: () => [['marimba', 'melody', 72, 72]],
  });
  assert.deepEqual(composeBar(own, 7, 5).byStep, byStep);
  assert.deepEqual(asked, [[7, 1]]);
  assert.deepEqual([...new Set([...notesFor(own).values()].map((note) => note.instrument))], ['marimba']);
});

const gong = {
  seconds: 0.6,
  rate: 16000,
  trim: 0.4,
  seat: [0.2, 0.1],
  standIn: 'celesta',
  layers: ({ f }) => [(o, sr) => mode(o, sr, f, 0.8, 0.5)],
};

test('a game may bring an instrument: it is built like the others, and stood in for until then', () => {
  const event = { step: 0, layer: 'melody', voice: 'gong', midi: 60, dur: 4, vel: 0.8, off: 0 };
  const byStep = Array.from({ length: BAR }, (_, i) => (i ? [] : [event]));
  const own = theme('menu', {
    arrange: () => ({ half: 0, bars: [byStep, byStep, byStep, byStep] }),
    ranges: () => [['gong', 'melody', 60, 60]],
  });
  assert.ok(renderNote('gong', 60, true, gong).data.length <= 0.6 * 16000 + 1);
  const { ctx, engine, run } = engineOn({ themes: { menu: own }, instruments: { gong } });
  run(1);
  assert.ok(made(ctx, 'osc') > 0, 'the celesta voice stands in');
  engine.prepare();
  const live = made(ctx, 'osc');
  run(BAR);
  assert.equal(made(ctx, 'osc'), live);
  assert.equal(made(ctx, 'noise'), 1, 'its buffer plays');
});

test('one call builds at most one note, and only the theme that plays is kept', () => {
  const ctx = new FakeContext();
  const bank = createBank(ctx, { now: () => 0 });
  bank.use(THEMES.menu);
  const count = notesFor(THEMES.menu).size;
  for (let built = 1; built <= count; built++) {
    bank.work();
    assert.equal(ctx.buffersMade, built);
  }
  assert.ok(!bank.pending);
  const one = bank.bytes();
  assert.ok(one > 1e5 && one < 6e6, `${one}`);
  bank.use(theme('high', { tonic: 67 }));
  bank.buildAll();
  bank.use(THEMES.menu);
  bank.buildAll();
  assert.equal(bank.bytes(), one);
});

test('the engine plays the live voice until a note is built, then the built one', () => {
  const { ctx, engine, run } = engineOn();
  run(2 * BAR);
  assert.ok(made(ctx, 'osc') > 0);
  assert.equal(made(ctx, 'noise'), 0);
  engine.prepare();
  const live = made(ctx, 'osc');
  run(2 * BAR);
  assert.equal(made(ctx, 'osc'), live);
  assert.ok(made(ctx, 'noise') > 0);
});

/** A sound of the fixture, past its first tap, and a way to let time pass. */
function running(game = {}) {
  const sound = setup(game);
  sound.audio.unlock();
  const after = (ms, count = 1) => {
    for (let i = 0; i < count; i++) {
      sound.clock.ms += ms;
      sound.ctx().currentTime += ms / 1000;
      sound.tick();
    }
    return sound.ctx().buffersMade;
  };
  return { ...sound, after };
}

test('no note is built while something on screen moves', () => {
  const { audio, after } = running();
  const before = after(100, 3);
  assert.ok(after(2000) > before, 'still again: the notes are built');
  audio.sfx('tap');
  audio.sfx('pile');
  const moving = after(0, 0);
  assert.equal(after(100, 15), moving);
  assert.ok(after(100, 10) > moving, 'then it goes on');
});

test('no note is built while the music is off', () => {
  const { after } = running({ music: 0 });
  const before = after(0, 0);
  assert.equal(after(5000), before);
});

test('the room is made after the first tap, a bit at a time, while nothing moves', () => {
  const { ctx, after } = running();
  const room = ctx().nodes.find((node) => node.kind === 'convolver');
  after(100);
  assert.ok(!room.buffer, 'the tap makes no room');
  let beats = 0;
  for (; !room.buffer && beats < 100; beats++) after(2100);
  assert.ok(beats > 2);
  assert.equal(room.buffer.getChannelData(1).length, Math.floor(ctx().sampleRate * 1.5));
});

test('a song starts again only after more than two seconds without music', () => {
  const { audio, ctx, clock, after } = running();
  // Every song starts with a bus of its own that is set to 1.
  const songs = () => ctx().nodes.filter((node) => node.kind === 'gain' && node.gain.events.some((e) => e.type === 'set' && e.value === 1)).length;
  after(50, 40);
  audio.setMuted(true);
  clock.ms += 1000;
  audio.setMuted(false);
  after(50, 10);
  assert.equal(songs(), 1);
  audio.setMuted(true);
  clock.ms += 5000;
  audio.setMuted(false);
  after(50, 10);
  assert.equal(songs(), 2);
});

test('a game may bring its own music', () => {
  const calls = [];
  const createMusic = (ctx, graph, options) => new Proxy(new MusicEngine(ctx, graph, options), {
    get(engine, name) {
      if (name === 'setTheme') calls.push('setTheme');
      const value = Reflect.get(engine, name);
      return typeof value === 'function' ? value.bind(engine) : value;
    },
  });
  setup({ createMusic }).audio.unlock();
  assert.ok(calls.length > 0);
});

test('the scheduler looks ahead, never bursts after a pause and does nothing when hidden', () => {
  const seq = createSequencer(0.1);
  const times = [];
  const options = { onStep: (_, time) => times.push(time), stepSeconds: () => 0.15 };
  assert.equal(advanceSequencer(seq, 0.1, options), 'scheduled');
  assert.ok(times.every((t) => t >= 0.1 && t < 0.35));
  times.length = 0;
  assert.equal(advanceSequencer(seq, 60, options), 'resynced');
  assert.ok(times.length <= 2 && times[0] > 60);
  assert.equal(advanceSequencer(seq, 61, { ...options, hidden: true }), 'skipped');
  assert.equal(advanceSequencer(seq, 61, { ...options, running: false }), 'skipped');
});

test('voices are capped, the room is deterministic and the graph ends in the speakers', () => {
  const budget = new VoiceBudget(2, 1);
  assert.ok(budget.acquire(0, 1) && budget.acquire(0, 1));
  assert.ok(!budget.acquire(0.5, 1));
  assert.ok(budget.acquire(0.5, 1, true));
  assert.ok(budget.acquire(2, 3), 'finished voices are released');
  assert.deepEqual(generateImpulse(4000, 0.2, 3), generateImpulse(4000, 0.2, 3));
  const made = [new Float32Array(800), new Float32Array(800)];
  createReverb({
    sampleRate: 4000,
    createConvolver: () => ({ connect() {}, buffer: null }),
    createGain: () => ({ connect() {} }),
    createBuffer: () => ({ getChannelData: (c) => made[c] }),
  }, { seconds: 0.2, seed: 3 });
  const written = generateImpulse(4000, 0.2, 3);
  assert.ok(made.every((side, c) => side.every((x, n) => x === written[c][n])), 'and is what the room plays');
  const ctx = new FakeContext({ sampleRate: 8000 });
  buildGraph(ctx);
  assert.equal(ctx.destination.inputs.length, 1);
});

test('volumes are fractions; a bad value keeps the old one; muting silences the master', () => {
  assert.deepEqual(mergeVolumes(VOLUMES, { master: 2, music: -1, sfx: 'x' }), { master: 1, music: 0, sfx: 0.8 });
  assert.deepEqual(mergeVolumes(VOLUMES), VOLUMES);
  assert.equal(busGains(VOLUMES, true).master, 0);
  assert.equal(busGains({ master: 0.5, music: 1, sfx: 1 }).master, busGains({ master: 1, music: 1, sfx: 1 }).master / 8);
});

test('the sound uses no Math.random() and no recordings', () => {
  const root = fileURLToPath(new URL('../../src/audio/', import.meta.url));
  for (const name of readdirSync(root, { recursive: true }).filter((file) => String(file).endsWith('.js'))) {
    const source = readFileSync(join(root, String(name)), 'utf8');
    assert.ok(!/Math\.random|\bfetch\s*\(|decodeAudioData|new Audio\b|\.(mp3|ogg|wav|m4a)\b/.test(source), String(name));
  }
});
