/**
 * An animal of one piece (src/creatures/skin.js, src/skin/): its skin is that of
 * its shapes as they are, within its share of triangles, with no hole in it, and
 * its shut eyes are strokes. At the battery saver it stays stacked.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnimals } from '../../src/creatures/animals.js';
import { hedgehog } from '../../src/creatures/animals/hedgehog.js';
import skin from '../../src/creatures/animals/hedgehog-skin.js';
import { skinned, stampOf } from '../../src/creatures/skin.js';
import { CAPS } from '../../src/skin/make.js';
import { unpack } from '../../src/skin/pack.js';

const PRESETS = /** @type {const} */ (['high', 'balanced', 'saver']);
const KIND = skinned(hedgehog, skin);
const at = (how, more = {}) => ({ x: 0, y: 0, z: 0, turn: 0, how, k: 1, ...more });
const joint = (animals, name) => /** @type {any} */ (animals.object.getObjectByName(name));

test('the skin is that of the shapes as they are now (npm run skins)', () => {
  assert.equal(stampOf(hedgehog), skin.of);
});

test('an animal of one piece is within its share, and its skin is closed', () => {
  for (const preset of PRESETS) {
    const animals = createAnimals([{ kind: KIND }], { preset });
    const mesh = /** @type {any} */ (animals.object.children.find((child) => child.name === 'animals'));
    assert.ok(mesh.geometry.index.count / 3 <= CAPS[preset] + 8, `${mesh.geometry.index.count / 3} on ${preset}`);
    animals.dispose();
    if (preset === 'saver') continue;

    const { index, weights } = unpack(skin[preset]);
    const edges = new Map();
    for (let f = 0; f < index.length; f += 3) {
      for (let n = 0; n < 3; n += 1) {
        const [a, b] = [index[f + n], index[f + ((n + 1) % 3)]];
        const key = a < b ? `${a} ${b}` : `${b} ${a}`;
        edges.set(key, (edges.get(key) ?? 0) + 1);
      }
    }
    assert.equal([...edges.values()].filter((times) => times < 2).length, 0, `holes on ${preset}`);
    for (let i = 0; i < weights.length; i += 4) {
      assert.ok(Math.abs(weights[i] + weights[i + 1] + weights[i + 2] + weights[i + 3] - 1) < 0.01);
    }
  }
});

test('at the battery saver it is stacked as it was, with the strokes added', () => {
  const count = (kind) => {
    const animals = createAnimals([{ kind }], { preset: 'saver' });
    const mesh = /** @type {any} */ (animals.object.children.find((child) => child.name === 'animals'));
    const triangles = mesh.geometry.index.count / 3;
    animals.dispose();
    return triangles;
  };
  const more = count(KIND) - count(hedgehog);
  assert.ok(more > 0 && more <= 40, `${more} more`);
});

test('asleep its eyes are gone and strokes hang in their place', () => {
  const animals = createAnimals([{ kind: KIND }]);
  animals.set(0, at('stand'));
  animals.update(0.02, true);
  assert.ok(joint(animals, 'eyes').scale.y > 0.9);
  assert.equal(joint(animals, 'shut').scale.y, 0);
  animals.set(0, at('nest'));
  for (let i = 0; i < 60; i += 1) animals.update(1 / 30, true);
  assert.equal(joint(animals, 'eyes').scale.y, 0);
  assert.equal(joint(animals, 'shut').scale.y, 1);
  animals.dispose();
});

test('only a pose that asks for it swings on, and never in calm motion', () => {
  const animals = createAnimals([{ kind: KIND }, { kind: KIND }]);
  const ears = (calm) => {
    for (let i = 0; i < 12; i += 1) {
      const y = Math.sin((i / 11) * Math.PI) * 0.4;
      animals.set(0, at('stand', { y, loose: 1 }));
      animals.set(1, at('stand', { y, x: 2 }));
      animals.update(1 / 30, calm);
    }
    animals.set(0, at('stand', { loose: 1 }));
    animals.set(1, at('stand', { x: 2 }));
    animals.update(1 / 30, calm);
    const tips = [];
    animals.object.traverse((each) => { if (each.name === 'head') tips.push(each.rotation.x); });
    return Math.abs(tips[0] - tips[1]);
  };
  assert.ok(ears(false) > 0.002);
  assert.ok(ears(true) < 1e-9);
  animals.dispose();
});
