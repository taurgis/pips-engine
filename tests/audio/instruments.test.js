/** The built instruments and how notes are played: the same everywhere, without a click, and sound on one speaker too. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTRUMENTS, noteJob, padApart, renderNote } from '../../src/audio/music/instruments.js';
import { bodyGain } from '../../src/audio/music/partials.js';
import { express, tensionAt } from '../../src/audio/music/express.js';
import { createReverb } from '../../src/audio/music/reverb.js';
import { MusicEngine } from '../../src/audio/music/engine.js';
import { midiToFrequency } from '../../src/audio/music/theory.js';
import { FakeContext } from '../../testing/fake-audio.js';
import { THEMES } from './fixture.js';

const rms = (data, from, length) => Math.sqrt(data.subarray(from, from + length).reduce((sum, v) => sum + v * v, 0) / length);
const alike = (a, b) => {
  let [ab, aa, bb] = [0, 0, 0];
  a.forEach((v, i) => { ab += v * b[i]; aa += v * v; bb += b[i] * b[i]; });
  return ab / Math.sqrt(aa * bb);
};

test('each instrument gives the same short note every time, at full level and without a click at the end', () => {
  for (const [name, spec] of Object.entries(INSTRUMENTS)) {
    const note = renderNote(name, 72);
    assert.deepEqual(note.data, renderNote(name, 72).data, name);
    assert.ok(note.data.every((v) => Number.isFinite(v) && Math.abs(v) <= 1.0001), name);
    assert.ok(note.data.some((v) => Math.abs(v) > 0.99), name);
    assert.ok(note.data.length <= Math.ceil(spec.seconds * spec.rate) + 1, name);
    if (!note.loop) assert.ok(Math.abs(note.data.at(-1)) < 0.001, `${name} ends quietly`);
  }
});

test('a harder hit is brighter, and a note is built in small steps', () => {
  const brightness = (data) => data.reduce((sum, v, i) => sum + (i ? (v - data[i - 1]) ** 2 : 0), 0) / data.reduce((sum, v) => sum + v * v, 0);
  for (const name of ['kalimba', 'marimba', 'clarinet']) {
    assert.ok(brightness(renderNote(name, 72, true).data) > brightness(renderNote(name, 72, false).data), name);
  }
  const job = noteJob('kalimba', 72, true);
  let steps = 1;
  while (!job.step()) steps++;
  assert.ok(steps > 5, `${steps}`);
});

test('a repeating buffer has no seam, and a blown tone held for 3 s does not die away', () => {
  for (const name of ['flute', 'clarinet', 'organ', 'pad']) {
    for (const midi of [57, 72]) {
      const { data, loop, sampleRate } = renderNote(name, midi);
      const [from, to] = loop.map((seconds) => Math.round(seconds * sampleRate));
      let usual = 0;
      for (let i = from + 1; i < to; i++) usual = Math.max(usual, Math.abs(data[i] - data[i - 1]));
      assert.ok(Math.abs(data[from] - data[to - 1]) <= usual * 1.05, `${name} ${midi}: jump at the seam`);
      if (name === 'pad') continue; // its voices beat on purpose
      // Played for 3 s: the attack once, then the loop.
      const played = Float32Array.from({ length: 3 * sampleRate }, (_, i) => data[i < to ? i : from + ((i - from) % (to - from))]);
      const window = sampleRate / 2;
      const levels = [1, 2, 3, 4, 5].map((n) => rms(played, n * window, window));
      assert.ok(Math.min(...levels) > Math.max(...levels) / 2, `${name} ${midi}: ${levels.map((l) => l.toFixed(3))}`);
    }
  }
});

test('a line breathes before a leap and between two equal notes, and never by much', () => {
  const how = { song: THEMES.menu.song, from: 0, rootOf: () => 60 };
  const [step, leap, same, last] = express([[0, 60, 8], [8, 62, 8], [16, 71, 8], [24, 71, 8]], how).map((note) => note.hold);
  assert.ok(step > leap && leap >= same && last > same, `${step} ${leap} ${same} ${last}`);
  for (const { gain, hold } of express(THEMES.menu.song.tune, how)) assert.ok(gain >= 0.7 && gain <= 1.42 && hold >= 0.5 && hold < 1);
});

test('the harmony swells towards the V and comes to rest at home', () => {
  const { song } = THEMES.menu;
  assert.equal(tensionAt(song, 7 * song.beats * 4 + 8), 0);
  assert.ok(tensionAt(song, 3 * song.beats * 4 + 8) > 0, 'the question stays open');
});

test('a repeated note seldom sounds the same twice, and the filters are shared', () => {
  const ctx = new FakeContext({ sampleRate: 11025 });
  const engine = new MusicEngine(ctx, { music: ctx.createGain() }, { themes: THEMES, seed: 4 });
  engine.setTheme('menu');
  engine.prepare('menu');
  const seats = [];
  const toned = engine._toned.bind(engine);
  engine._toned = (instrument, side, tone) => {
    seats.push(`${instrument} ${tone}`);
    return toned(instrument, side, tone);
  };
  for (let i = 0; i < 256; i++) engine.onStep(i, 0.1 + i * 0.15);
  const names = [...new Set(seats.map((seat) => seat.split(' ')[0]))];
  const busy = names.filter((name) => seats.filter((seat) => seat.startsWith(`${name} `)).length > 60);
  assert.ok(busy.length >= 2, `${names}`);
  for (const name of busy) {
    const tones = seats.filter((seat) => seat.startsWith(`${name} `));
    const usual = Math.max(...[0, 1, 2].map((tone) => tones.filter((seat) => seat === `${name} ${tone}`).length));
    assert.ok(usual < tones.length * 0.9, `${name}: ${usual} of ${tones.length}`);
  }
  assert.ok(ctx.nodes.filter((node) => node.kind === 'biquad').length <= 36);
  assert.ok(Object.values(engine.wander).every((off) => Math.abs(off) < 0.04));
});

test('the wood round a string sings along in some places and not in others', () => {
  for (const name of ['violin', 'bass', 'board']) {
    const all = Array.from({ length: 60 }, (_, i) => bodyGain(name, 80 * 2 ** (i / 10)));
    assert.ok(Math.max(...all) > 1.15 && Math.min(...all) < 0.9 && Math.max(...all) < 4, `${name}: ${Math.min(...all)} to ${Math.max(...all)}`);
  }
});

test('the pad is wide on two speakers and whole on one', () => {
  for (const midi of [52, 56, 60, 64, 68]) {
    const { data, sampleRate } = renderNote('pad', midi);
    const from = Math.round(padApart(midiToFrequency(midi)) * sampleRate);
    const right = data.map((_, i) => data[(i + from) % data.length]);
    const same = alike(data, right);
    assert.ok(same > 0.1 && same < 0.9, `${midi}: ${same.toFixed(2)}`);
  }
});

test('the room is a little different in each ear, not another room', () => {
  const { convolver } = createReverb(new FakeContext({ sampleRate: 22050 }), { seed: 11 });
  const same = alike(convolver.buffer.getChannelData(0), convolver.buffer.getChannelData(1));
  assert.ok(same > 0.3 && same < 0.7, same.toFixed(2));
});
