/** Motes stand still in calm motion, and the shade under a thing lies flat and faces up. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { contactShade } from '../../src/look/contact.js';
import { createMotes } from '../../src/look/motes.js';

test('motes move with time, and not in calm motion', () => {
  const motes = createMotes({ count: 5 });
  const material = /** @type {any} */ (motes.mesh.material);
  motes.update(10);
  assert.equal(material.uniforms.time.value, 10);
  motes.update(20, { calm: true });
  const still = material.uniforms.time.value;
  motes.update(30, { calm: true });
  assert.equal(material.uniforms.time.value, still);
  motes.dispose();
});

test('the same seed gives the same motes', () => {
  const spots = () => Array.from(createMotes({ count: 8, seed: 3 }).mesh.geometry.attributes.spot.array);
  assert.deepEqual(spots(), spots());
});

test('the shade lies flat, every face looks up, and two share their shape', () => {
  const { geometry } = contactShade();
  const at = geometry.attributes.position;
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < geometry.index.count; i += 3) {
    [a, b, c].forEach((v, k) => v.fromBufferAttribute(at, geometry.index.getX(i + k)));
    assert.equal(a.y + b.y + c.y, 0);
    assert.ok(b.sub(a).cross(c.sub(a)).y >= -1e-9);
  }
  assert.equal(geometry.index.count / 3, 7 * 24);
  assert.equal(contactShade({ around: 12 }).geometry.index.count / 3, 7 * 12);
  assert.equal(contactShade().geometry, geometry);
  assert.notEqual(contactShade({ lean: [0, 0] }).geometry, geometry);
});
