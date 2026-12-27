/** The camera leans in and comes back, and glides to where the fit puts it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera } from 'three';
import { createCameraMoves } from 'pips-engine/feel/camera.js';

function setUp() {
  const camera = new PerspectiveCamera(22, 1, 1, 200);
  const size = { width: 400, height: 800 };
  camera.position.set(0, 0, 10);
  const moves = createCameraMoves(camera, () => size);
  const run = (seconds) => {
    for (let i = 0; i < seconds * 60 + 1; i += 1) moves.update(1 / 60);
  };
  const fit = () => {
    camera.position.set(0, 2, 20);
    camera.setViewOffset(size.width, size.height, 0, 100, size.width, size.height);
  };
  return { camera, size, moves, run, fit };
}

test('a lean goes nearer and stays, until the camera is put elsewhere', () => {
  const { camera, moves, run } = setUp();
  moves.lean(1.06);
  run(0.6);
  assert.ok(Math.abs(camera.zoom - 1.06) < 1e-9);
  assert.equal(moves.moving, false);
  moves.stop();
  assert.equal(camera.zoom, 1);
});

test('a glide starts where the camera was and ends where the change put it, out of the lean', () => {
  const { camera, moves, run, fit } = setUp();
  moves.lean(1.06);
  run(0.6);
  moves.glide(fit);
  assert.equal(camera.position.z, 10);
  assert.ok(Math.abs(camera.zoom - 1.06) < 1e-9);
  moves.update(0.2);
  assert.ok(camera.position.z > 10 && camera.position.z < 20);
  run(0.5);
  assert.equal(camera.position.z, 20);
  assert.equal(camera.view.offsetY, 100);
  assert.equal(camera.zoom, 1);
  assert.equal(moves.moving, false);
});

test('a screen that turns ends the glide, so that the fit holds', () => {
  const { camera, size, moves, fit } = setUp();
  moves.glide(fit);
  size.width = 800;
  camera.position.set(1, 1, 30);
  moves.update(0.1);
  assert.equal(moves.moving, false);
  assert.equal(camera.position.z, 30);
});
