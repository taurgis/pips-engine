/** A ring under the finger that takes turns, and never more than about ten ticks a second. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTouchMarks } from 'pips-engine/feel/touch.js';
import { fakeDom } from '../helpers/fake-dom.js';

function marks({ calm = false } = {}) {
  const { doc } = fakeDom();
  const parent = doc.createElement('body');
  let time = 0;
  let ticks = 0;
  const made = createTouchMarks({
    parent: /** @type {any} */ (parent), sound: () => { ticks += 1; }, calm: () => calm, now: () => time,
  });
  return { made, rings: parent.children, at: (ms) => { time = ms; }, ticks: () => ticks };
}

test('the rings take turns, and a ring used again starts again', () => {
  const { made, rings } = marks();
  assert.equal(rings.length, 3);
  assert.ok(rings.every((ring) => ring.attributes['aria-hidden'] === 'true'));
  made.ring(10, 20);
  assert.equal(rings[0].style.left, '10px');
  assert.equal(rings[0].style.top, '20px');
  assert.equal(rings[0].className, 'pip-ring is-a');
  made.ring(1, 1);
  made.ring(2, 2);
  made.ring(3, 3);
  assert.equal(rings[0].className, 'pip-ring is-b');
  made.dispose();
  assert.equal(rings.length, 0);
});

test('calm motion is said on the ring', () => {
  const { made, rings } = marks({ calm: true });
  made.ring(1, 1);
  assert.match(rings[0].className, /is-calm/);
});

test('ticks do not come faster than about ten a second', () => {
  const { made, at, ticks } = marks();
  for (let ms = 0; ms < 1000; ms += 20) {
    at(ms);
    made.tick();
  }
  assert.equal(ticks(), 10);
});
