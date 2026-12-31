/** The richer light: off until asked for, three parts apart, and two ways to wear it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import { soft } from '../../src/look/materials.js';
import { createRichLight, installRichLight, richNumbers } from '../../src/look/rich-light.js';

/** What a renderer would hand to onBeforeCompile. */
const compiled = (material, renderer = {}) => {
  const shader = { uniforms: {}, fragmentShader: 'void main() {}', vertexShader: '' };
  material.onBeforeCompile(shader, renderer);
  return shader;
};
const names = (parts) => parts.map((part) => part.define);

test('each part is there only when it is given', () => {
  assert.deepEqual(names(richNumbers({})), []);
  assert.deepEqual(names(richNumbers({ ground: {} })), ['PIP_GROUND']);
  assert.deepEqual(names(richNumbers({ shade: {}, rim: {} })), ['PIP_SHADE', 'PIP_RIM']);
});

test('switched off, its numbers leave the light as it is', () => {
  const [shade, ground, rim] = richNumbers({ shade: {}, ground: {}, rim: {} }, false).map((part) => part.values);
  assert.deepEqual([...shade.pipCool.toArray(), ...shade.pipWarm.toArray()], [1, 1, 1, 1, 1, 1]);
  assert.deepEqual(ground.pipGround.toArray().slice(2), [1, 0]);
  assert.deepEqual(rim.pipSky.toArray(), [0, 0, 0]);
  assert.equal(rim.pipBroad, 1);
});

test('only what wears it compiles with it, and only on the asked renderer', () => {
  const mine = {};
  const light = createRichLight({ shade: {} }, { renderer: mine });
  const plain = soft();
  const worn = light.wear(soft());
  assert.equal(compiled(plain).fragmentShader, 'void main() {}');
  assert.match(compiled(worn, mine).fragmentShader, /#define PIP_SHADE\nuniform vec3 pipCool;/);
  assert.equal(compiled(worn, {}).fragmentShader, 'void main() {}');
  assert.notEqual(worn.customProgramCacheKey(), plain.customProgramCacheKey());
});

test('who wears it keeps what it did before, and takes new numbers without a new shader', () => {
  const light = createRichLight({ ground: { floor: 2 } });
  const material = soft();
  material.onBeforeCompile = (shader) => { shader.vertexShader = 'mine'; };
  light.wear(material);
  light.wear(material);
  const shader = compiled(material);
  assert.equal(shader.vertexShader, 'mine');
  assert.equal(shader.fragmentShader.split('#define PIP_GROUND').length, 2);
  assert.equal(shader.uniforms.pipGround.value.x, 2);
  light.change({ ground: { floor: 5 } });
  assert.equal(shader.uniforms.pipGround.value.x, 5);
  light.show({ ground: false });
  assert.deepEqual(shader.uniforms.pipGround.value.toArray().slice(2), [1, 0]);
  light.show({ rim: false });
  assert.equal(shader.uniforms.pipGround.value.z, 0.62);
});

test('for the whole page the numbers are built in, and give way to what a material wears', () => {
  installRichLight({ rim: { wash: 0.4 } });
  const chunk = ShaderChunk.lights_physical_pars_fragment;
  assert.match(chunk, /#ifndef PIP_RIM\n#define PIP_RIM\nconst vec3 pipSky = vec3\(/);
  assert.match(chunk, /const float pipBroad = 0\.0;/);
  assert.ok(!chunk.includes('#define PIP_SHADE'));
});
