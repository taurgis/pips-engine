/** How the notes are played and what they are made of: small, never the same twice, and sound on one speaker too. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeContext } from '../fake-audio.js';
import { MUSIC } from './music.js';

const alike = (a, b) => {
  let [ab, aa, bb] = [0, 0, 0];
  a.forEach((v, i) => { ab += v * b[i]; aa += v * v; bb += b[i] * b[i]; });
  return ab / Math.sqrt(aa * bb);
};

/**
 * `expressRules({ themes, harmony })` makes the tests of how a game's tunes are played.
 *
 * `harmony`: what the harmony does at the end of the answer: `'answer'`, it is calmer than at the
 * end of the question, and the menu tune is home; `'home'`, every tune is home there; `null`, the
 * game has a rule of its own. `first`: the theme the tests play. `pieces`: what is played, when that
 * is more than the themes. `bodies`: the wooden bodies of the instruments. `filters` and `wander`:
 * the most the engine may use. `always`: instruments that have to be among those played often enough
 * to be looked at. `music`: what differs from the engine's, for a composer of the game's own.
 */
export function expressRules({
  themes, harmony = 'answer', first = 'menu', pieces = Object.values(themes), bodies = ['violin', 'bass', 'board'],
  filters = 36, wander = 0.04, always = [], music = {},
}) {
  const { express, tensionAt, padApart, renderNote, bodyGain, MusicEngine, createReverb, midiToFrequency } = { ...MUSIC, ...music };
  const songs = Object.values(themes).filter((theme) => theme.song);

  test('a line breathes before a leap and between two equal notes, and never by much', () => {
    const flat = { song: themes[first].song, from: 0, rootOf: () => 60 };
    const [step, leap, same, last] = express([[0, 60, 8], [8, 62, 8], [16, 71, 8], [24, 71, 8]], flat).map((how) => how.hold);
    assert.ok(step > leap && leap >= same && last > same, `${step} ${leap} ${same} ${last}`);
    for (const theme of pieces.filter((one) => one.song)) {
      for (const { gain, hold } of express(theme.song.tune, { song: theme.song, from: 0, rootOf: () => 60 })) {
        assert.ok(gain >= 0.7 && gain <= 1.42 && hold >= 0.5 && hold < 1, theme.id);
      }
    }
  });

  if (harmony) test('the harmony swells towards the V and comes to rest at the end of the answer', () => {
    for (const { id, song } of songs) {
      const question = tensionAt(song, 3 * song.beats * 4 + 8);
      const answer = tensionAt(song, 7 * song.beats * 4 + 8);
      if (harmony === 'home') {
        assert.equal(answer, 0, id);
        assert.ok(question > 0, `${id}: the question stays open`);
      } else {
        assert.ok(question > answer, `${id}: the question stays open, the answer does not`);
      }
    }
    if (harmony === 'answer') assert.equal(tensionAt(themes[first].song, 7 * themes[first].song.beats * 4 + 8), 0, 'home');
  });

  test('a repeated note seldom sounds the same twice, and the filters are shared', () => {
    const ctx = new FakeContext({ sampleRate: 11025 });
    const engine = new MusicEngine(ctx, { music: ctx.createGain() }, { themes, seed: 4 });
    engine.setTheme(first);
    engine.prepare(first);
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
    assert.deepEqual(always.filter((name) => !busy.includes(name)), [], 'played often');
    for (const name of busy) {
      const tones = seats.filter((seat) => seat.startsWith(`${name} `));
      const usual = Math.max(...[0, 1, 2].map((tone) => tones.filter((seat) => seat === `${name} ${tone}`).length));
      assert.ok(usual < tones.length * 0.9, `${name}: ${usual} of ${tones.length}`);
    }
    assert.ok(ctx.nodes.filter((node) => node.kind === 'biquad').length <= filters);
    assert.ok(Object.values(engine.wander).every((off) => Math.abs(off) < wander));
  });

  test('the wood round a string sings along in some places and not in others', () => {
    for (const body of bodies) {
      const name = typeof body === 'string' ? body : JSON.stringify(body);
      const all = Array.from({ length: 60 }, (_, i) => bodyGain(body, 80 * 2 ** (i / 10)));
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
}
