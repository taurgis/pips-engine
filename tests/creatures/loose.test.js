/**
 * What hangs loose (src/creatures/loose.js): it swings on after a movement and
 * rests within a moment, a leap is the same at any pace of pictures, and it
 * stays within what it may.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLoose, LOOSE, loosened } from '../../src/creatures/loose.js';

const NAMES = Object.keys(LOOSE);
const STILL = Object.fromEntries(NAMES.map((name) => [name, 0]));
const LEAP_S = 0.5;
/** Where it is `t` seconds into a leap forward that starts after a moment of rest. */
const leap = (t) => {
  const u = Math.min(1, Math.max(0, (t - 0.1) / LEAP_S));
  return { x: 0, y: 1.6 * u * (1 - u), z: u * 0.8, turn: 0 };
};
const LANDED = 0.1 + LEAP_S;

/** The offsets at every picture, `rate` of them a second, for `seconds`. */
function run(rate, seconds = 2) {
  const loose = createLoose();
  const seen = [];
  for (let i = 0; i <= Math.round(seconds * rate); i += 1) {
    const t = i / rate;
    loose.step(STILL, leap(t), 1 / rate);
    seen.push({ t, off: loose.lay(STILL, {}, 1) });
  }
  return seen;
}

test('after a leap each passes its rest and is still within 0.7 s', () => {
  const seen = run(60);
  for (const name of ['earBack', 'earL', 'tailPitch', 'squash']) {
    const after = seen.filter(({ t }) => t > LANDED);
    assert.ok(seen.some(({ off }) => Math.abs(off[name]) > LOOSE[name].under * 0.5), `${name} moves`);
    assert.ok(after.some(({ off }) => off[name] > 0) && after.some(({ off }) => off[name] < 0), `${name} passes its rest`);
    const late = Math.max(...after.filter(({ t }) => t > LANDED + 0.7).map(({ off }) => Math.abs(off[name])));
    // Under half a degree and a hundredth of its height: nothing to see.
    assert.ok(late < 0.01, `${name} still moves ${late.toFixed(3)} after 0.7 s`);
  }
});

test('a leap is the same at 30 and at 240 pictures a second', () => {
  const slow = run(30);
  const fast = run(240);
  for (const name of NAMES) {
    let worst = 0;
    for (let i = 0; i < slow.length; i += 1) worst = Math.max(worst, Math.abs(slow[i].off[name] - fast[i * 8].off[name]));
    assert.ok(worst < 0.02, `${name} differs ${worst.toFixed(3)}`);
  }
});

test('it stays within what it may, by the share that is asked', () => {
  for (const { off } of run(60)) {
    for (const name of NAMES) {
      assert.ok(off[name] <= LOOSE[name].most + 1e-9 && off[name] >= -LOOSE[name].under - 1e-9, name);
    }
  }
  const loose = createLoose();
  loose.step(STILL, leap(0), 1 / 60);
  for (let t = 1 / 60; t < 0.3; t += 1 / 60) loose.step(STILL, leap(t), 1 / 60);
  assert.ok(NAMES.every((name) => loose.lay(STILL, {}, 0)[name] === 0), 'no share, no swing');
  for (const swung of loosened(STILL, 0.5)) {
    for (const name of NAMES) assert.ok(swung[name] <= LOOSE[name].most * 0.5 && swung[name] >= -LOOSE[name].under * 0.5, name);
  }
});

test('put somewhere else it does not fling its ears', () => {
  const loose = createLoose();
  loose.step(STILL, { x: 0, y: 0, z: 0, turn: 0 }, 1 / 60);
  loose.step(STILL, { x: 3, y: 0, z: 5, turn: 0 }, 1 / 60);
  loose.step(STILL, { x: 3, y: 0, z: 5, turn: 0 }, 1 / 60);
  assert.ok(Object.values(loose.lay(STILL, {}, 1)).every((v) => v === 0));
});
