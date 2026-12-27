/** The shadow of the engine takes the place of Three.js' soft lookup, once. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import { FOUR_PLACES, installSoftShadow } from '../../src/look/shadow.js';

test('a second call leaves the lookup of a lamp with a point of light alone', () => {
  const lookups = () => ShaderChunk.shadowmap_pars_fragment.split('float phi = ').length - 1;
  const before = lookups();
  installSoftShadow();
  installSoftShadow();
  assert.equal(lookups(), before - 1);
  assert.ok(ShaderChunk.shadowmap_pars_fragment.includes(FOUR_PLACES));
});
