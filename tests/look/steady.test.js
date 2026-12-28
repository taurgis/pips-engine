/** A pace a slow device can keep (IM4): 30 even pictures first, softer only after that. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPace } from '../../src/look/pace.js';
import { createAutoQuality, QUALITY } from '../../src/look/quality.js';
import { createSteady, STEADY_MS } from '../../src/look/steady.js';

const IPAD = {
  userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X) AppleWebKit/605.1.15 Version/15.6 Mobile/15E148 Safari/604.1',
  platform: 'iPad', maxTouchPoints: 5, cores: 2,
};
const DESKTOP = { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140', platform: 'Linux x86_64', cores: 12, memory: 8 };

/** Plays moving pictures whose times apart are taken from `gaps` in turn, for `seconds`. */
function player(frame) {
  let now = 1000;
  return (seconds, ...gaps) => {
    const found = [];
    const end = now + seconds * 1000;
    for (let i = 0; now < end; i += 1) {
      now += gaps[i % gaps.length];
      const one = frame(now, true);
      if (one) found.push(one);
    }
    return found;
  };
}

const at60 = 1000 / 60;

/** The old iPad as measured: about 37 pictures a second on a screen of 60. */
const uneven = [at60, at60 * 2, at60 * 2];

test('the old iPad goes straight to a steady 30, with everything on and as sharp as before', () => {
  const auto = createAutoQuality(IPAD, 'auto', QUALITY, { pace: 'auto' });
  const play = player(auto.frame);
  const sharp = auto.pixelRatio(2, 768, 1024);
  assert.equal(auto.beat, 0);
  assert.deepEqual(play(3, ...uneven), ['rest']);
  assert.equal(auto.beat, STEADY_MS);
  assert.equal(auto.preset, 'balanced');
  assert.equal(auto.pixelRatio(2, 768, 1024), sharp);
  assert.deepEqual(play(60, STEADY_MS), [], 'and then it holds');
  assert.equal(auto.beat, STEADY_MS, 'not tried at 60 again');
});

test('a device a little short of 60 gets a steady 30, never a softer picture', () => {
  // About 20 ms a picture, as an old iPad on a light level: one picture in five takes two beats.
  const auto = createAutoQuality(IPAD, 'auto', QUALITY, { pace: 'auto' });
  const play = player(auto.frame);
  const sharp = auto.pixelRatio(2, 768, 1024);
  assert.deepEqual(play(2.2, at60, at60, at60, at60, at60 * 2), ['rest']);
  assert.equal(auto.beat, STEADY_MS);
  assert.equal(auto.pixelRatio(2, 768, 1024), sharp);
});

test('a long picture now and then costs nothing', () => {
  // Every second or so one of a fifth of a second: rubbish being collected, a shape being sent.
  const often = (/** @type {number} */ pace) => [...Array.from({ length: 59 }, () => pace), 200];
  const quick = createSteady();
  assert.deepEqual(player(quick.frame)(30, ...often(at60)), []);
  assert.deepEqual([quick.beat, quick.sharpness], [0, 1]);

  const held = createSteady({ steady: true });
  assert.deepEqual(player(held.frame)(30, ...often(STEADY_MS)), []);
  assert.equal(held.sharpness, 1);
});

test('a device that cannot keep 30 gets softer, and only then loses its shadows', () => {
  const auto = createAutoQuality(IPAD, 'auto', QUALITY, { pace: 'auto' });
  const play = player(auto.frame);
  const sharp = auto.pixelRatio(2, 768, 1024);
  play(2.2, ...uneven);
  for (const factor of [0.89, 0.79, 0.63]) {
    assert.deepEqual(play(2.2, 40), ['rest']);
    assert.equal(auto.preset, 'balanced');
    assert.ok(Math.abs(auto.pixelRatio(2, 768, 1024) - sharp * factor) < 1e-9, `${factor}`);
  }
  assert.deepEqual(play(2.2, 40), ['now']);
  assert.equal(auto.preset, 'saver');
  assert.deepEqual(play(10, 50), [], 'there is nothing lower');
});

test('a step up that does not hold is taken back, and no other is tried', () => {
  const auto = createAutoQuality(IPAD, 'auto', QUALITY, { pace: 'auto' });
  const play = player(auto.frame);
  play(2.2, ...uneven);
  play(2.2, 40);
  const soft = auto.pixelRatio(2, 768, 1024);
  play(12, STEADY_MS);
  assert.equal(auto.nextLevel(), true);
  assert.ok(auto.pixelRatio(2, 768, 1024) > soft);
  assert.deepEqual(play(2.4, 40), ['rest']);
  assert.equal(auto.pixelRatio(2, 768, 1024), soft);
  play(20, STEADY_MS);
  assert.equal(auto.nextLevel(), false);
});

test('screens of 30, 120 and 60: Low Power Mode keeps everything, a fast one is held to 60', () => {
  const low = createSteady();
  assert.deepEqual(player(low.frame)(30, STEADY_MS), []);
  assert.deepEqual([low.beat, low.sharpness, low.steady], [0, 1, false]);

  const quick = createSteady();
  assert.deepEqual(player(quick.frame)(3, 1000 / 120), []);
  assert.equal(quick.beat, at60);
  assert.deepEqual(player(quick.frame)(20, at60), [], 'held to 60 it holds');
  assert.equal(quick.beat, at60);

  const auto = createAutoQuality(DESKTOP, 'auto', QUALITY, { pace: 'auto' });
  player(auto.frame)(12, at60);
  assert.equal(auto.nextLevel(), false, 'already at the top');
});

test('a chosen quality is left alone, and without a pace nothing is held to a beat', () => {
  const chosen = createAutoQuality(IPAD, 'balanced', QUALITY, { pace: 'auto' });
  assert.deepEqual(player(chosen.frame)(20, 40), []);
  assert.equal(chosen.beat, 0);
  const plain = createAutoQuality(IPAD);
  player(plain.frame)(20, ...uneven);
  assert.equal(plain.beat, 0);
  const trial = createAutoQuality(IPAD, 'balanced', QUALITY, { pace: 'steady' });
  assert.equal(trial.beat, STEADY_MS);
});

/** The times a loop draws: a screen of 60, asked each frame. */
function drawnAt(pace, motion, from, seconds) {
  const times = [];
  for (let i = 1; i <= seconds * 60; i += 1) {
    const now = from + i * at60;
    if (pace.frame(now, motion) !== null) times.push(now);
  }
  return times;
}

test('held to 30, moving pictures are even, and no time gets lost', () => {
  const pace = createPace();
  pace.reset(1000);
  const times = drawnAt(pace, { lively: true, beat: STEADY_MS }, 1000, 2);
  assert.ok(Math.abs(times.length - 60) <= 1, `${times.length}`);
  const gaps = times.slice(2).map((now, i) => now - times[i + 1]);
  assert.ok(gaps.every((gap) => Math.abs(gap - STEADY_MS) < 1), `${Math.min(...gaps)} to ${Math.max(...gaps)}`);
});

test('a movement that stops between two beats is still shown at rest, also in calm motion', () => {
  const pace = createPace();
  pace.reset(1000);
  const moving = { lively: true, calm: true, beat: STEADY_MS };
  pace.frame(1000 + at60, moving);
  pace.frame(1000 + at60 * 2, moving);
  const skipped = [3, 4].map((i) => pace.frame(1000 + at60 * i, moving)).indexOf(null);
  assert.ok(skipped >= 0, 'one of two frames is left out');
  const last = createPace();
  last.reset(1000);
  last.frame(1000 + at60, moving);
  while (last.frame(1000 + at60 * 2, moving) !== null) last.frame(1000 + at60 * 3, moving);
  assert.notEqual(last.frame(1000 + at60 * 4, { calm: true }), null, 'the last state is drawn');
  assert.equal(last.frame(1000 + at60 * 5, { calm: true }), null, 'and then nothing more');
});
