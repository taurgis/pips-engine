/**
 * Whole animals (src/creatures/animals.js): every animal is within its share of
 * the budget, cheap to move, only breathes in calm motion, and stays within the
 * balls that measure it. An extra is worn without changing the animal.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { animalSteps, createAnimals } from '../../src/creatures/animals.js';
import { gait, hedgehog, plan, spec } from '../../src/creatures/animals/hedgehog.js';
import { shape } from '../../src/creatures/animals/hedgehog-pose.js';
import { moved, quadBalls } from '../../src/creatures/balls.js';
import { bedtimeFace } from '../../src/creatures/extras/bedtime-face.js';
import { nightcap } from '../../src/creatures/extras/nightcap.js';

const PRESETS = /** @type {const} */ (['high', 'balanced', 'saver']);
/** Triangles of one animal, without its ink line. */
const SHARE = { high: 1300, balanced: 700, saver: 400 };
/** The same, asleep in its nightcap: bedtime face and cap, one or two in a level. */
const WORN = { high: 2100, balanced: 1100, saver: 600 };
const HOWS = ['stand', 'go', 'gather', 'leap', 'peek', 'curl', 'ball', 'turn', 'climb', 'nest', 'cheer', 'sleep', 'wake'];
const ANIMALS = [{ kind: hedgehog, gait, plan, shape, spec }];
const SLEEPER = () => ({ kind: hedgehog, extras: [bedtimeFace(), nightcap()] });

const at = (how, more = {}) => ({ x: 0, y: 0, z: 0, turn: 0, how, k: 1, ...more });
const meshOf = (animals) => /** @type {any} */ (animals.object.children.find((child) => child.name === 'animals'));
const triangles = (animals) => meshOf(animals).geometry.index.count / 3;
const joint = (animals, name) => /** @type {any} */ (animals.object.getObjectByName(name));

/** Every drawn vertex in the animal's own frame, `[x, y, z, joint]`. */
function read(animals) {
  animals.object.updateMatrixWorld(true);
  const mesh = meshOf(animals);
  const joints = mesh.geometry.getAttribute('skinIndex');
  const point = new Vector3();
  return Array.from({ length: joints.count }, (_, i) => {
    mesh.getVertexPosition(i, point);
    return [point.x, point.y, point.z, mesh.skeleton.bones[joints.getX(i)].name];
  });
}

test('one animal is within its share of triangles, bare and dressed', (t) => {
  for (const { kind } of ANIMALS) {
    for (const preset of PRESETS) {
      const bare = createAnimals([{ kind }], { preset });
      const worn = createAnimals([SLEEPER()], { preset });
      t.diagnostic(`${kind.name} ${preset}: ${triangles(bare)}, asleep in its cap ${triangles(worn)}`);
      assert.ok(triangles(bare) <= SHARE[preset], `${kind.name} has ${triangles(bare)} triangles on ${preset}`);
      assert.ok(triangles(worn) <= WORN[preset], `${kind.name} dressed has ${triangles(worn)} triangles on ${preset}`);
      bare.dispose();
      worn.dispose();
    }
  }
});

test('however many there are, one picture and one ink line, and moving them makes no geometry', () => {
  const animals = createAnimals(Array.from({ length: 6 }, SLEEPER));
  assert.equal(animals.object.children.filter((child) => 'isSkinnedMesh' in child).length, 2);
  const geometries = () => animals.object.children.filter((child) => 'isSkinnedMesh' in child)
    .map((mesh) => `${/** @type {any} */ (mesh).geometry.id} ${/** @type {any} */ (mesh).geometry.attributes.position.version}`);
  const before = geometries();
  for (let frame = 0; frame < 30; frame += 1) {
    for (let id = 0; id < 6; id += 1) animals.set(id, at(frame % 2 ? 'wake' : 'sleep', { x: id }));
    animals.update(1 / 30, false);
  }
  assert.deepEqual(geometries(), before);
  animals.dispose();
});

test('the shapes of a level are made a step at a time', () => {
  const steps = animalSteps('saver', [SLEEPER(), null]);
  assert.equal(steps.length, 7);
  for (const step of steps) step();
});

test('nobody is seen before it has a place, and an empty entry keeps its number free', () => {
  const animals = createAnimals([null, { kind: hedgehog, size: 1.5 }]);
  const root = joint(animals, 'root');
  assert.equal(root.scale.x, 0);
  animals.set(0, at('stand'));
  assert.equal(root.scale.x, 0);
  animals.set(1, at('stand', { x: 2 }));
  assert.equal(root.scale.x, 1.5);
  assert.equal(root.position.x, 2);
  // Put away, it stays away as time goes on.
  animals.set(1, null);
  animals.update(0.1, false);
  assert.equal(root.scale.x, 0);
  animals.poke(1);
  animals.dispose();
});

test('asleep its eyes are lines, awake they are large, and otherwise they are its own', () => {
  const animals = createAnimals([SLEEPER()]);
  const shown = (how) => {
    animals.set(0, at(how));
    return ['eyes', 'lids', 'wide'].map((name) => joint(animals, name).scale.x > 0);
  };
  assert.deepEqual(shown('stand'), [true, false, false]);
  assert.deepEqual(shown('sleep'), [false, true, false]);
  assert.deepEqual(shown('wake'), [false, false, true]);
  assert.ok(joint(animals, 'head').scale.x > 1.15, 'its head is larger');
  animals.dispose();
});

test('what it wears leaves the animal as it was', () => {
  const bare = createAnimals([{ kind: hedgehog }]);
  const worn = createAnimals([{ kind: hedgehog, extras: [nightcap()] }]);
  for (const animals of [bare, worn]) animals.set(0, at('go', { far: 0.2 }));
  const [a, b] = [read(bare), read(worn)];
  assert.ok(b.length > a.length);
  // Its own vertices come first, in the same places.
  assert.deepEqual(b.slice(0, a.length), a);
  bare.dispose();
  worn.dispose();
});

test('in calm motion somebody who stands or sleeps only breathes', () => {
  for (const how of ['stand', 'sleep']) {
    const animals = createAnimals([SLEEPER()]);
    animals.set(0, at(how));
    animals.update(1, true);
    const first = read(animals);
    let most = 0;
    for (let i = 0; i < 60; i += 1) {
      animals.update(0.2, true);
      for (const [v, [x, y, z, name]] of read(animals).entries()) {
        // Its own eyes still blink; shut and large ones do not.
        if (name !== 'eyes') most = Math.max(most, Math.hypot(x - first[v][0], y - first[v][1], z - first[v][2]));
      }
    }
    assert.ok(most > 0.003, `does not breathe in ${how}`);
    assert.ok(most < 0.025, `moves ${most.toFixed(3)} in calm motion, ${how}`);
    animals.dispose();
  }
});

test('every drawn vertex stays within 0.03 of the balls, in every how and at every k', () => {
  for (const { kind, gait: its, plan: body, shape: held, spec: balls } of ANIMALS) {
    const ballsOf = quadBalls(its, { plan: body, shape: held }, balls);
    const animals = createAnimals([{ kind }], { preset: 'high' });
    let worst = { far: 0.03, what: '' };
    for (const how of HOWS) {
      for (let k = 0; k <= 10; k += 1) {
        for (let f = 0; f < 8; f += 1) {
          const pose = at(how, { k: k / 10, far: (f / 8) * its.stride * (how === 'ball' ? 6 : 1) });
          animals.set(0, pose);
          animals.update(0.263, false);
          const root = its.root?.(how, pose.k, { far: pose.far });
          const list = ballsOf(how, pose.k, { far: pose.far })
            .map(([x, y, z, r]) => (root ? [...moved([x, y, z], { rsx: root.sx ?? 1, rsy: root.sy ?? 1, pivot: its.pivot, rroll: root.roll ?? 0, rpitch: root.pitch ?? 0, ry: root.y ?? 0, rz: root.z ?? 0 }), r] : [x, y, z, r]));
          for (const [x, y, z, name] of read(animals)) {
            let least = Infinity;
            for (const [bx, by, bz, r] of list) {
              least = Math.min(least, Math.hypot(x - bx, y - by, z - bz) - r);
              if (least <= worst.far) break;
            }
            if (least > worst.far) worst = { far: least, what: `${name} at ${[x, y, z].map((v) => Number(v).toFixed(2))} in ${how} k ${pose.k}` };
          }
        }
      }
    }
    assert.equal(worst.what, '', `the ${kind.name}'s ${worst.what} is ${worst.far.toFixed(3)} outside`);
    animals.dispose();
  }
});
