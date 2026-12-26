/** The colours are set by filling in the function Three.js leaves for that: once a page. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ACESFilmicToneMapping, CustomToneMapping, ShaderChunk } from 'three';
import { FILM, toneCurve } from '../../src/look/tone.js';

test('the curve goes in place of the empty function, the same one again is fine, another one is not', (t) => {
  t.mock.method(console, 'warn', () => {});
  assert.equal(toneCurve(FILM), CustomToneMapping);
  const chunk = ShaderChunk.tonemapping_pars_fragment;
  assert.equal(chunk.split('vec3 CustomToneMapping(').length, 2);
  assert.ok(chunk.includes('ACESFilmicToneMapping( color )'));
  assert.equal(toneCurve(FILM), CustomToneMapping);
  assert.equal(toneCurve('vec3 CustomToneMapping( vec3 color ) { return color * 0.5; }'), ACESFilmicToneMapping);
  assert.equal(ShaderChunk.tonemapping_pars_fragment, chunk);
});
