import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { balloons } from '../../src/world/life/balloons.js';
import { birds } from '../../src/world/life/birds.js';
import { buds } from '../../src/world/life/buds.js';
import { butterflies } from '../../src/world/life/butterflies.js';
import { dragonflies } from '../../src/world/life/dragonflies.js';
import { fish } from '../../src/world/life/fish.js';
import { glints } from '../../src/world/life/glints.js';
import { jellyfish } from '../../src/world/life/jellyfish.js';
import { leaves } from '../../src/world/life/leaves.js';
import { owl } from '../../src/world/life/owls.js';
import { reeds } from '../../src/world/life/reeds.js';
import { snail } from '../../src/world/life/snails.js';
import { swimmer } from '../../src/world/life/swimmer.js';
import { turtle } from '../../src/world/life/turtle.js';
import { whale } from '../../src/world/life/whale.js';

const SPOTS = /** @type {[number, number][]} */ ([[0, 0], [1.5, 0.4], [3, -0.2], [0.6, 1.4], [2.2, 1.1], [1, -0.8]]);

/** Every thing there is, and the most triangles it may be. */
const THINGS = {
  butterflies: [() => butterflies({ spots: SPOTS }), 210],
  birds: [() => birds({ perches: [{ at: [0, 0], kind: 'robin', facing: 1 }, { at: [1, 0], kind: 'dunnock', facing: -1 }] }), 200],
  dragonflies: [() => dragonflies({ spots: SPOTS }), 120],
  owl: [() => owl(), 190],
  snail: [() => snail(), 190],
  leaves: [() => leaves({ from: [0, 3], to: [2, 3], drop: 3 }), 210],
  buds: [() => buds({ spots: [[0, 0], [1, 0]] }), 160],
  glints: [() => glints({ spots: Array.from({ length: 16 }, (_, i) => [i, 0]) }), 390],
  reeds: [() => reeds({ clumps: [[0, 0], [2, 0, 1.2]] }), 80],
  balloons: [() => balloons({ bunches: [[0, 0]] }), 180],
  fish: [() => fish({ from: [-2, 0], to: [2, 0.5] }), 100],
};

const corners = (thing) => [...thing.object.geometry.getAttribute('position').array];

for (const [name, [make, most]] of Object.entries(THINGS)) {
  test(`${name}: the same picture at the same time, whatever came before`, () => {
    const [a, b] = [make(), make()];
    for (let t = 0; t < 40; t += 0.37) a.update(t);
    a.update(12.3);
    b.update(12.3);
    assert.deepEqual(corners(a), corners(b));
    assert.ok(corners(a).every(Number.isFinite));
  });

  test(`${name}: nothing moves in calm motion`, () => {
    const thing = make();
    thing.update(0, true);
    const before = corners(thing);
    for (let t = 1; t < 60; t += 1.7) assert.equal(thing.update(t, true), false);
    assert.deepEqual(corners(thing), before);
  });

  test(`${name}: stays light`, () => {
    const triangles = make().object.geometry.getIndex().count / 3;
    assert.ok(triangles <= most, `${triangles} triangles`);
  });
}

test('the whale passes, waits out of the picture and hangs still in calm motion', () => {
  const thing = whale({ from: [-10, 0, -8], to: [10, 1, -8], long: 40, quiet: 10 });
  const [body, joint, flipper] = thing.object.children[0].children;
  thing.update(10);
  assert.ok(thing.object.visible);
  assert.equal(thing.object.position.x, -5);
  assert.notEqual(joint.rotation.z, 0);
  thing.update(45);
  assert.ok(!thing.object.visible);
  thing.update(0, true);
  assert.equal(thing.object.position.x, 0);
  assert.equal(joint.rotation.z, 0);
  assert.equal(thing.update(33, true), false);
  const triangles = [body, joint.children[0], flipper, flipper].reduce((sum, mesh) => sum + /** @type {import('three').Mesh} */ (mesh).geometry.getIndex().count / 3, 0);
  assert.ok(triangles <= 2000, `${triangles} triangles`);
  thing.dispose();
});

for (const [name, kind] of Object.entries({ turtle, jellyfish })) {
  test(`${name}: passes, waits out of the picture and hangs still in calm motion`, () => {
    const thing = swimmer(kind, { from: [-3, 0], to: [3, 0], speed: 0.5, quiet: 5, colour: '#3a6fc0', opacity: 0.7 });
    const holder = thing.object.children[0];
    const mesh = /** @type {import('three').SkinnedMesh} */ (thing.object.getObjectByName('animal'));
    const bones = () => mesh.skeleton.bones.flatMap((bone) => [...bone.position.toArray(), ...bone.quaternion.toArray()]);
    thing.update(6);
    assert.equal(holder.position.x, 0);
    const swimming = bones();
    thing.update(9.3);
    assert.notDeepEqual(bones(), swimming);
    thing.update(6);
    assert.deepEqual(bones(), swimming);
    thing.update(14);
    assert.ok(!holder.visible);
    thing.update(0, true);
    const still = bones();
    assert.equal(thing.update(20, true), false);
    assert.deepEqual(bones(), still);
    assert.ok(mesh.geometry.getIndex().count / 3 <= 9000, `${mesh.geometry.getIndex().count / 3} triangles`);
    thing.dispose();
  });
}

test('a bud opens at a tap and closes again', () => {
  const thing = buds({ spots: [[0, 0]] });
  thing.update(0);
  const shut = corners(thing);
  thing.tap(0, 1);
  thing.update(4);
  assert.notDeepEqual(corners(thing), shut);
  thing.update(30);
  assert.deepEqual(corners(thing), shut);
});

test('no thing of a background leaves anything to chance', () => {
  const folder = new URL('../../src/world/life/', import.meta.url);
  for (const file of readdirSync(folder)) {
    assert.doesNotMatch(readFileSync(new URL(file, folder), 'utf8'), /Math\.random|Date\.now|performance\.now/, file);
  }
});
