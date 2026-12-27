/** A burst leaves from its place, ends by itself and is made the same way twice. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { BURST_SHAPES, createBurst } from 'pips-engine/feel/burst.js';

function burst(options = {}) {
  const parent = new Group();
  const camera = new PerspectiveCamera();
  camera.updateMatrixWorld(true);
  return { parent, made: createBurst({ parent, camera, colours: ['#ff0000', '#00ff00'], ...options }) };
}
const placeOf = (mesh, i) => {
  const matrix = new Matrix4();
  mesh.getMatrixAt(i, matrix);
  return new Vector3().setFromMatrixPosition(matrix);
};
const run = (made, seconds) => {
  for (let i = 0; i < seconds * 60; i += 1) made.update(1 / 60);
};

test('pieces come from the place, and are all gone after their time', () => {
  const { parent, made } = burst();
  assert.equal(made.mesh.visible, false);
  made.burst([[2, 1, 0]], { count: 8, long: 0.8 });
  made.update(1 / 60);
  assert.equal(made.mesh.count, 8);
  assert.equal(made.mesh.visible, true);
  assert.ok(placeOf(made.mesh, 0).distanceTo(new Vector3(2, 1, 0)) < 0.2);
  run(made, 1.2);
  assert.equal(made.active, false);
  assert.equal(made.mesh.visible, false);
  made.dispose();
  assert.equal(parent.children.length, 0);
});

test('a later place waits its turn, and there are never more than `most`', () => {
  const { made } = burst({ most: 20 });
  made.burst([[0, 0, 0], [5, 0, 0]], { count: 6, late: 0.3 });
  made.update(1 / 60);
  assert.equal(made.mesh.count, 6);
  run(made, 0.4);
  assert.equal(made.mesh.count, 12);
  made.burst([[0, 0, 0]], { count: 30 });
  made.update(1 / 60);
  assert.ok(made.mesh.count <= 20);
  made.clear();
  assert.equal(made.mesh.visible, false);
});

test('the same burst twice gives the same picture', () => {
  const [a, b] = [burst(), burst()];
  for (const one of [a, b]) {
    one.made.burst([[0, 0, 0]], { count: 5 });
    run(one.made, 0.25);
  }
  for (let i = 0; i < 5; i += 1) assert.deepEqual(placeOf(a.made.mesh, i), placeOf(b.made.mesh, i));
});

test('each shape can be drawn', () => {
  for (const name of /** @type {(keyof typeof BURST_SHAPES)[]} */ (Object.keys(BURST_SHAPES))) {
    const { made } = burst({ shape: name });
    assert.ok(made.mesh.geometry.getAttribute('position').count > 3, name);
  }
});
