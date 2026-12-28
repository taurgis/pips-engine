/** A theme without a written tune, whose music is made up as it goes, and a sound with a call of its own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { composeBar, harmonyTonic, stepsPerBar, LAYERS } from '../../src/audio/music/composer.js';
import { planPhrase } from '../../src/audio/music/generate.js';
import { MusicEngine } from '../../src/audio/music/engine.js';
import { notesFor } from '../../src/audio/music/bank.js';
import { stepSecondsFor } from '../../src/audio/music/sequencer.js';
import { SCALES } from '../../src/audio/music/theory.js';
import { createEffects } from '../../src/audio/effects.js';
import { note } from '../../src/audio/steps.js';
import { FakeContext } from '../../testing/fake-audio.js';
import { setup, THEMES, SOUNDS } from './fixture.js';

const MEADOW = {
  id: 'meadow', tonic: 69, harmony: 'major', bpm: 92, reverb: 0.34, swing: 0, leadOctave: 12, cadence: 4, melody: 'pentatonic',
  layers: { ...THEMES.menu.layers },
  progressions: [[0, 4, 5, 3], [0, 5, 3, 4], [5, 3, 0, 4]],
  leads: ['flute', 'kalimba'],
  arps: ['kalimba', 'pluck'],
  arpPatterns: [[0, 2, 1, 2, 0, 1, 2, 1], [0, 1, 2, 3, 2, 1, 2, 1]],
  bass: [[{ step: 0, kind: 'root' }, { step: 8, kind: 'fifth' }]],
  perc: [{ shaker: [4, 12], tick: [] }],
};
const WITH = { ...THEMES, meadow: MEADOW };
const bars = (seed, count = 24) => Array.from({ length: count }, (_, i) => composeBar(MEADOW, seed, i));

test('the made-up music stays in key and on the bar, is the same for a seed and does not loop', () => {
  assert.equal(stepsPerBar(MEADOW), 16);
  const inKey = new Set(SCALES.major.map((s) => (harmonyTonic(MEADOW) + s) % 12));
  for (const event of bars(11).flatMap((bar) => bar.byStep.flat())) {
    assert.ok(LAYERS.includes(event.layer));
    assert.ok(event.step >= 0 && event.step < 16 && event.vel > 0 && event.vel <= 1);
    for (const midi of event.tones ?? (event.midi ? [event.midi] : [])) assert.ok(inKey.has(midi % 12) && midi >= 36 && midi <= 92, `${midi}`);
  }
  assert.equal(JSON.stringify(bars(11, 8)), JSON.stringify(bars(11, 8)));
  assert.notEqual(JSON.stringify(bars(11, 8)), JSON.stringify(bars(12, 8)));
  const plans = new Set(Array.from({ length: 8 }, (_, i) => JSON.stringify(planPhrase(MEADOW, 5, i))));
  assert.ok(plans.size >= 7);
});

test('the engine builds its notes and plays it with fewer voices; after a silence it goes on', () => {
  assert.ok(notesFor(MEADOW).size > 20);
  const ctx = new FakeContext({ sampleRate: 11025 });
  const music = ctx.createGain();
  const engine = new MusicEngine(ctx, { music }, { themes: WITH, seed: 4 });
  engine.setTheme('meadow');
  let at = 0;
  const run = (count) => {
    for (let i = 0; i < count; i++, at++) engine.onStep(at, 0.1 + at * stepSecondsFor(MEADOW.bpm));
  };
  run(32);
  assert.equal(engine.budget.cap, 16);
  const { peak } = ctx.measure(music);
  assert.ok(peak > 0.05 && peak < 0.9, `${peak}`);

  const song = engine.song;
  engine.restart();
  run(1);
  assert.equal(engine.song, song, 'no new song');
  engine.setTheme('place');
  engine.restart();
  run(1);
  assert.equal(engine.themeId, 'place', 'but another theme need not wait for the bar line');
  assert.equal(engine.budget.cap, 24);
});

const CALLS = {
  ...SOUNDS,
  drive: {
    trim: 0.5,
    plan: (k, rng) => [note('marimba', k(0), 0, 0.1, 0.4, rng)],
    call: ({ kind }) => (kind === 'duck' ? (k, rng) => [note('flute', k(4), 0.06, 0.1, 0.4, rng)] : null),
  },
};

test('a call comes on top of its sound, at its own level, and can be left out', () => {
  const { effectPlan } = createEffects(CALLS);
  const plan = (detail, options) => effectPlan('drive', THEMES.menu, () => 0.5, detail, options);
  assert.deepEqual(plan({ kind: 'duck' }).map((step) => [step.voice, step.vel]), [['marimba', 0.2], ['flute', 0.4]]);
  assert.equal(plan({}).length, 1);
  assert.equal(plan({ kind: 'duck' }, { call: false }).length, 1);
});

test('a call that would talk over the one before is left out, the sound itself is not', () => {
  const game = setup({ music: 0, sounds: CALLS });
  game.audio.unlock();
  const added = (at, detail) => {
    game.ctx().currentTime = at;
    return game.added(() => game.audio.sfx('drive', detail)).length;
  };
  const both = added(0, { kind: 'duck' });
  const plain = added(0.1, {});
  assert.ok(both > plain && plain > 0);
  assert.equal(added(0.2, { kind: 'duck' }), plain);
  assert.equal(added(0.26, { kind: 'duck' }), both);
});

test('a game says how long Pip waits for an effect that tells something', () => {
  const heardAt = (pipWait) => {
    const game = setup({ music: 0, pipWait, sounds: { horn: { trim: 1, telling: true, plan: (k, rng) => [note('flute', k(0), 0, 3, 0.4, rng)] } } });
    game.audio.unlock();
    game.audio.sfx('horn');
    game.audio.pipSay('Hoera!', 'cheer');
    return game.added(() => {
      game.ctx().currentTime = 1.1;
      game.win.runTimeouts();
    }).length;
  };
  assert.ok(heardAt(1) > 0);
  assert.equal(heardAt(undefined), 0);
});
