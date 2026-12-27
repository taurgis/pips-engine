/** A refused shader is said once on the canvas. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { watchShaders } from '../../src/look/watch-shaders.js';

/** The calls of a second try, on a stub. `linked` answers for the link. */
function stubLink(linked, calls = []) {
  return {
    LINK_STATUS: 'link status',
    getShaderSource: (shader) => `source of ${shader}`,
    shaderSource: (shader, source) => calls.push(['source', shader, source]),
    compileShader: (shader) => calls.push(['compile', shader]),
    linkProgram: (program) => calls.push(['link', program]),
    getProgramParameter: () => linked(),
  };
}

test('a shader refused once is tried again with other text, and nothing is told when that works', (t) => {
  t.mock.method(console, 'warn', () => {});
  const failed = t.mock.method(console, 'error', () => {});
  const renderer = { debug: {} };
  const canvas = new EventTarget();
  let told = 0;
  canvas.addEventListener('paintfailed', () => told++);
  watchShaders(/** @type {any} */ (renderer), canvas);
  const calls = [];
  renderer.debug.onShaderError(stubLink(() => true, calls), 'program', 'vertex', 'fragment');
  assert.deepEqual(calls, [
    ['source', 'vertex', 'source of vertex\n// again\n'], ['compile', 'vertex'],
    ['source', 'fragment', 'source of fragment\n// again\n'], ['compile', 'fragment'],
    ['link', 'program'],
  ]);
  assert.equal(told, 0);
  assert.equal(failed.mock.callCount(), 0);
});

test('the first refused shader is told with the chip, the next ones are not', (t) => {
  t.mock.method(console, 'error', () => {});
  const renderer = { debug: {} };
  const canvas = new EventTarget();
  const told = [];
  canvas.addEventListener('paintfailed', (event) => told.push(event.detail));
  watchShaders(/** @type {any} */ (renderer), canvas);
  const gl = {
    ...stubLink(() => false),
    getShaderInfoLog: (shader) => shader,
    getProgramInfoLog: () => '',
    getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }),
    getParameter: () => 'Mali-G52',
  };
  renderer.debug.onShaderError(gl, {}, '', "ERROR: S0032:\nno default precision");
  renderer.debug.onShaderError(gl, {}, '', 'another');
  assert.deepEqual(told, ['ERROR: S0032: no default precision · Mali-G52']);
});
