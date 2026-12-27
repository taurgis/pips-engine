/** What still moves goes on quicker, and the fingers that came wait their turn. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHurry, createWaiting, HURRY_S } from 'pips-engine/feel/hurry.js';

/** Frames until a movement with `left` seconds to go is over, and the steps of its clock. */
function play(left, fps = 60) {
  const hurry = createHurry();
  hurry.start(left);
  const steps = [];
  let done = 0;
  while (done < left - 1e-6 && steps.length < 1000) {
    const step = hurry.step(1 / fps);
    steps.push(step);
    done += step;
  }
  return { seconds: steps.length / fps, steps };
}

test('whatever is left is gone in under half a second, at 60 and at 30 pictures', () => {
  for (const left of [1, 2.5, 4.2, 5]) {
    for (const fps of [60, 30]) {
      const { seconds } = play(left, fps);
      assert.ok(seconds > 0.4 && seconds <= HURRY_S + 1 / fps + 1e-9, `${left} s at ${fps}: ${seconds}`);
    }
  }
});

test('the pace only climbs, from about the usual one', () => {
  const { steps } = play(4.2);
  assert.ok(steps[0] < 3 / 60, `first step ${steps[0]}`);
  for (let i = 1; i < steps.length; i += 1) assert.ok(steps[i] > steps[i - 1]);
});

test('what is nearly there keeps its pace, and the clock is the usual one after a stop', () => {
  const hurry = createHurry();
  assert.equal(hurry.start(0.3), false);
  assert.equal(hurry.step(0.1), 0.1);
  assert.equal(hurry.start(4), true);
  assert.equal(hurry.on, true);
  hurry.stop();
  assert.equal(hurry.step(0.1), 0.1);
});

function waiting() {
  const calls = [];
  const note = (name) => (x, y) => calls.push([name, x, y]);
  return { calls, kept: createWaiting({ down: note('down'), move: note('move'), up: note('up') }) };
}

test('taps and buttons are done in their order, one at a time', () => {
  const { calls, kept } = waiting();
  kept.down(1, 1);
  kept.up(1, 1);
  kept.later(() => calls.push(['undo']));
  kept.down(2, 2);
  kept.up(3, 3);
  assert.equal(kept.size, 3);
  assert.equal(kept.next(), true);
  assert.deepEqual(calls, [['down', 1, 1], ['up', 1, 1]]);
  kept.next();
  kept.next();
  assert.deepEqual(calls.slice(2), [['undo'], ['down', 2, 2], ['up', 3, 3]]);
  assert.equal(kept.next(), false);
});

test('a finger that is still down is picked up where it is, and is the game\'s from then on', () => {
  const { calls, kept } = waiting();
  assert.equal(kept.move(0, 0), false);
  kept.down(1, 1);
  assert.equal(kept.move(5, 5), true);
  assert.equal(kept.move(6, 6), true);
  kept.next();
  assert.deepEqual(calls, [['down', 1, 1], ['move', 6, 6]]);
  assert.equal(kept.move(7, 7), false);
  assert.equal(kept.up(7, 7), false);
});

test('a finger that is taken away is forgotten, and a clear forgets all', () => {
  const { calls, kept } = waiting();
  kept.down(1, 1);
  kept.up(1, 1);
  kept.down(2, 2);
  kept.cancel();
  assert.equal(kept.size, 1);
  kept.clear();
  assert.equal(kept.next(), false);
  assert.deepEqual(calls, []);
});
