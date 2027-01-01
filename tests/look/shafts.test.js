/** Shafts of light are faint at their edges and gone at their foot, and they only add light. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AdditiveBlending } from 'three';
import { createShafts } from '../../src/look/shafts.js';

const OPTIONS = { list: [[0, 1, 0.5, 1], [3, 1, 0, 0.5]], top: 4, low: 1, across: 4, down: 2, alpha: 0.4 };

/** [x, y, alpha] of the corners of shaft `n`, row by row from the top. */
function corners(mesh, n) {
  const { position, color } = mesh.geometry.attributes;
  const each = 5 * 3;
  return Array.from({ length: each }, (_, i) => [position.getX(n * each + i), position.getY(n * each + i), color.getW(n * each + i)]);
}

test('a shaft is strongest in its middle near the top, and gone at its edges and foot', () => {
  const { mesh } = createShafts(OPTIONS);
  const [first, second] = [corners(mesh, 0), corners(mesh, 1)];
  assert.ok(Math.abs(first[2][2] - 0.4) < 1e-6);
  assert.ok(Math.abs(second[2][2] - 0.2) < 1e-6);
  for (const row of [0, 1, 2]) {
    assert.ok(first[row * 5][2] < 1e-6);
    assert.ok(first[row * 5 + 4][2] < 1e-6);
  }
  assert.ok(first.slice(10).every(([, , a]) => a === 0));
});

test('it leans and widens on the way down, and only adds light', () => {
  const { mesh, dispose } = createShafts(OPTIONS);
  const first = corners(mesh, 0);
  assert.deepEqual(first[2].slice(0, 2), [0, 4]);
  assert.deepEqual(first[12].slice(0, 2), [0.5, 1]);
  assert.ok(Math.abs((first[14][0] - first[10][0]) - 1.8) < 1e-6);
  assert.equal(mesh.material.blending, AdditiveBlending);
  assert.equal(mesh.material.depthWrite, false);
  assert.equal(mesh.geometry.index.count / 3, 2 * 2 * 4 * 2);
  dispose();
});
