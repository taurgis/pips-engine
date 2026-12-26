/** A twin per kind of mesh reads everything from its material, so that only the program differs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshStandardMaterial, ShaderMaterial } from 'three';
import { forKind, splitByKind } from '../../src/look/kinds.js';

const PLAIN = {};
const SKINNED = { isSkinnedMesh: true };
const INSTANCED = { isInstancedMesh: true, instanceColor: null };
const COLOURED = { isInstancedMesh: true, instanceColor: {} };

test('a plain mesh draws with the material, each other kind with a twin of its own, kept', () => {
  const material = new MeshStandardMaterial();
  assert.equal(forKind(material, PLAIN), material);
  const twins = [SKINNED, INSTANCED, COLOURED].map((object) => forKind(material, object));
  assert.equal(new Set([material, ...twins]).size, 4);
  assert.equal(forKind(material, SKINNED), twins[0]);
  assert.equal(new Set([material.id, ...twins.map((twin) => twin.id)]).size, 4);
});

test('a later change of the material reaches its twins', () => {
  const material = new ShaderMaterial();
  const twin = forKind(material, SKINNED);
  material.visible = false;
  material.needsUpdate = true;
  material.onBeforeCompile = () => {};
  assert.deepEqual([twin.visible, twin.version, twin.onBeforeCompile], [false, material.version, material.onBeforeCompile]);
  assert.equal(twin.uniforms, material.uniforms);
});

test('what the renderer writes on a twin reaches the material, and stays one thing', () => {
  const material = new ShaderMaterial();
  const twin = forKind(material, INSTANCED);
  material.uniformsNeedUpdate = true;
  assert.equal(twin.uniformsNeedUpdate, true);
  twin.uniformsNeedUpdate = false;
  assert.equal(material.uniformsNeedUpdate, false);
});

test('freeing the material frees its twins, and they can be used again', () => {
  const material = new MeshStandardMaterial();
  let freed = 0;
  material.addEventListener('dispose', () => { freed += 1; });
  const twin = forKind(material, SKINNED);
  twin.addEventListener('dispose', () => { freed += 10; });
  material.dispose();
  assert.equal(freed, 11);
  assert.equal(forKind(material, SKINNED), twin);
});

test('a renderer draws with the twin', () => {
  const material = new MeshStandardMaterial();
  const drawn = [];
  const renderer = { renderBufferDirect: (camera, scene, geometry, used) => drawn.push(used) };
  splitByKind(renderer);
  renderer.renderBufferDirect(null, null, null, material, PLAIN, null);
  renderer.renderBufferDirect(null, null, null, material, SKINNED, null);
  assert.deepEqual(drawn, [material, forKind(material, SKINNED)]);
});
