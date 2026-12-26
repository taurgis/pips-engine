/** The one place where a cheaper shadow goes is found in the Three.js of the games. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import { replaceShadowLookup } from '../../src/look/shadow.js';

test('the soft lookup, from its angle to its last sample, gives way to other code', () => {
  const before = ShaderChunk.shadowmap_pars_fragment;
  assert.ok(replaceShadowLookup('shadow = 1.0;'));
  const after = ShaderChunk.shadowmap_pars_fragment;
  assert.ok(after.length < before.length);
  assert.ok(after.includes('shadow = 1.0;'));
  // The lookup of a sun is the first; a lamp with a point of light keeps its own, which no game has.
  const lookups = (chunk) => chunk.split('float phi = ').length - 1;
  assert.equal(lookups(after), lookups(before) - 1);
  assert.ok(after.indexOf('shadow = 1.0;') < after.indexOf('getPointShadow'));
});

test('a chunk without it is left alone, and said', (t) => {
  t.mock.method(console, 'warn', () => {});
  assert.equal(replaceShadowLookup('shadow = 0.0;'), false);
});
