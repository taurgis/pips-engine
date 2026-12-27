/** The sums of the clarity check on pictures made by hand, and when the check is red. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { box, measure } from '../../tools/clarity/sums.js';
import { fallen } from '../../tools/clarity/table.mjs';

const W = 64;
/** Grey ground with a square of `figure` in the middle; `without` leaves the square out. */
function picture(figure, ground, without = false) {
  const data = new Uint8ClampedArray(W * W * 4).fill(255);
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const inside = !without && x >= 22 && x < 42 && y >= 22 && y < 42;
      data.fill(inside ? figure : ground, (y * W + x) * 4, (y * W + x) * 4 + 3);
    }
  }
  return data;
}

const sumsOf = (figure, ground) => {
  const full = picture(figure, ground);
  return measure({ full, bare: picture(figure, ground, true), noPip: full, width: W, height: W });
};

test('a box is the mean round each pixel, and the edge of the picture goes on', () => {
  const mean = box(Float32Array.from([3, 0, 0, 3, 0, 0, 3, 0, 0]), 3, 3, 1);
  assert.deepEqual([...mean].map((v) => Math.round(v * 100) / 100), [2, 1, 0, 2, 1, 0, 2, 1, 0]);
});

test('a dark figure on a pale ground has a clear edge, a pale one has none', () => {
  const clear = sumsOf(40, 220);
  assert.equal(clear.edge, 100);
  assert.ok(clear.top > 30, `${clear.top}`);
  assert.equal(sumsOf(200, 220).edge, 0);
  assert.ok(Math.abs(clear.fill - 9.8) < 0.1);
});

test('the check is red when a sum drops by more than 5 points, not at 5', () => {
  const before = { a: { edge: 50, top: 30, grey: 30 } };
  assert.deepEqual(fallen(before, { a: { edge: 45, top: 80, grey: 30 } }), []);
  assert.deepEqual(fallen(before, { a: { edge: 44.9, top: 30, grey: 30 } }), ['a: edge at 3:1 50% to 44.9%']);
});
