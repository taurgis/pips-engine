/** What a game with more in its music hands to the engine: notes held beside, a hook on every step, its own wood and turns. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MusicEngine } from '../../src/audio/music/engine.js';
import { createBank, notesFor } from '../../src/audio/music/bank.js';
import { stepSecondsFor } from '../../src/audio/music/sequencer.js';
import { bodyGain, thump } from '../../src/audio/music/partials.js';
import { phraseAt, phraseOf, ROLES } from '../../src/audio/music/lines.js';
import { FakeContext } from '../../testing/fake-audio.js';
import { theme, THEMES } from './fixture.js';

const HIGH = theme('high', { tune: THEMES.menu.song.tune.map(([at, midi, dur]) => [at, midi + 12, dur]) });

test('notes of the themes beside are built after those of the theme that plays, which does not wait for them', () => {
  const bank = createBank(new FakeContext(), { now: () => 0 });
  bank.use(THEMES.menu, [HIGH]);
  const own = notesFor(THEMES.menu);
  const all = new Set([...own.keys(), ...notesFor(HIGH).keys()]);
  assert.ok(all.size > own.size);
  for (let built = 0; built < own.size; built++) bank.work();
  const { instrument, base, hard } = own.values().next().value;
  assert.ok(bank.get(instrument, base, hard), 'the theme that plays is ready');
  assert.ok(bank.pending, 'the notes beside are still to come');
  bank.buildAll();
  const both = bank.bytes();
  bank.use(HIGH, [THEMES.menu]);
  assert.ok(!bank.pending, 'and nothing is built again on the way over');
  assert.equal(bank.bytes(), both);
});

test('the engine asks for the themes beside each theme it starts, and calls everyStep before the notes', () => {
  const asked = [];
  const steps = [];
  class Own extends MusicEngine {
    everyStep(played, songStep, time) {
      steps.push([played.id, songStep, time, this.ctx.nodes.length]);
    }
  }
  const ctx = new FakeContext({ sampleRate: 11025 });
  const engine = new Own(ctx, { music: ctx.createGain() }, {
    themes: THEMES,
    seed: 4,
    beside: (played) => {
      asked.push(played.id);
      return [];
    },
  });
  const seconds = stepSecondsFor(THEMES.menu.bpm);
  for (let at = 0; at < 3; at++) engine.onStep(at, 0.1 + at * seconds);
  assert.deepEqual(asked, ['menu']);
  assert.deepEqual(steps.map(([id, songStep, time]) => [id, songStep, time]), [0, 1, 2].map((at) => ['menu', at, 0.1 + at * seconds]));
  assert.ok(ctx.nodes.length > steps[0][3], 'the notes of the first step came after');
});

test('a game may bring the wood of an instrument of its own', () => {
  const box = [[210, 3, 4], [330, 4, -4], [430, 4, 4], [690, 4, -3]];
  assert.ok(bodyGain(box, 210) > 1.4);
  assert.ok(bodyGain(box, 330) < 1);
  assert.equal(thump(box, 0.1).length, 2);
  assert.equal(bodyGain('board', 300), bodyGain([[180, 2, 2], [300, 3, -2.5], [520, 2, 2], [1100, 2, -2], [1900, 1.2, 4]], 300));
});

test('pieces that take turns give each phrase its place among those of its own tune', () => {
  const plain = phraseAt(HIGH, 1, 5);
  assert.equal(plain.role, ROLES[5]);
  const other = theme('other', { tonic: 60 });
  const turned = phraseAt(HIGH, 1, 5, { count: 1, after: other });
  assert.equal(turned.role, ROLES[1]);
  assert.equal(turned.half, plain.half);
  assert.equal(turned.next, phraseOf(other, 1 - turned.half)[0][1]);
});
