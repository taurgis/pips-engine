/** What a game's kit of places does with the engine: steps, light, freeing, glue, chance. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, DataTexture, Group, InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from 'three';
import { addLights } from 'pips-engine/look/lights.js';
import { freeScenery, inSteps, lightScene } from 'pips-engine/world/place.js';
import { noise, random, seeded } from 'pips-engine/world/random.js';
import { glue } from 'pips-engine/world/shapes.js';

test('a place is made in the steps asked for, and finished in one go', () => {
  const done = [];
  let starts = 0;
  const places = inSteps((preset) => {
    starts += 1;
    return { preset, todo: [1, 2, 3].map((n) => () => done.push(`${preset}${n}`)) };
  });
  const steps = places.steps('low');
  steps.next().value();
  assert.deepEqual(done, ['low1']);
  assert.equal(places.finish('low').preset, 'low');
  assert.deepEqual(done, ['low1', 'low2', 'low3']);
  assert.equal(starts, 1);
  places.finish('low');
  assert.equal(starts, 2);
});

test('a step made ahead of a place that is finished does nothing', () => {
  const done = [];
  const places = inSteps(() => ({ todo: [() => done.push(1), () => done.push(2)] }));
  const [first, second] = places.steps('high');
  places.finish('high');
  first();
  second();
  assert.deepEqual(done, [1, 2]);
});

test('freeing takes the shapes, the instances and the own materials, and leaves what is shared', () => {
  const freed = [];
  const watch = (thing, name) => thing.addEventListener('dispose', () => freed.push(name));
  const shared = new MeshBasicMaterial();
  const own = new MeshBasicMaterial({ map: new DataTexture() });
  const [shape, other] = [new BoxGeometry(), new PlaneGeometry()];
  const many = new InstancedMesh(other, own, 2);
  const root = new Group();
  const object = new Group();
  root.add(object);
  object.add(new Mesh(shape, shared), many);
  many.userData.free = () => freed.push('its own');
  watch(shared, 'shared');
  watch(own, 'own');
  watch(own.map, 'picture');
  watch(shape, 'shape');
  watch(other, 'other');
  watch(many, 'instances');
  freeScenery(object, new Set([shared]));
  assert.deepEqual(freed.sort(), ['instances', 'its own', 'other', 'own', 'picture', 'shape']);
  assert.equal(object.parent, null);
  freeScenery(undefined);
});

test('without a list of shared materials no material is freed', () => {
  let freed = 0;
  const material = new MeshBasicMaterial();
  material.addEventListener('dispose', () => { freed += 1; });
  freeScenery(new Mesh(new BoxGeometry(), material));
  assert.equal(freed, 0);
});

test('a place sets the sun and the sky of a scene', () => {
  const scene = new Scene();
  lightScene(scene, { from: [1, 2, 3], sun: '#ff0000', sky: '#00ff00', ground: '#0000ff' });
  const sun = addLights(scene);
  sun.userData.sky = scene.children.find((child) => child.isHemisphereLight);
  lightScene(scene, { from: [1, 2, 3], sun: '#ff0000', sky: '#00ff00', ground: '#0000ff' });
  assert.deepEqual(sun.position.toArray(), [1, 2, 3]);
  assert.equal(sun.color.getHexString(), 'ff0000');
  assert.equal(sun.userData.sky.color.getHexString(), '00ff00');
  assert.equal(sun.userData.sky.groundColor.getHexString(), '0000ff');
});

test('glued shapes are one, with no ink direction where a part had none', () => {
  const inked = new BoxGeometry();
  inked.setAttribute('inkNormal', inked.attributes.normal.clone());
  const bare = new PlaneGeometry();
  bare.setIndex(null);
  bare.setAttribute('uv', bare.attributes.uv);
  const count = inked.attributes.position.count + bare.attributes.position.count;
  const all = glue([inked, bare]);
  assert.equal(all.attributes.position.count, count);
  assert.equal(all.attributes.inkNormal.count, count);
});

test('chance is the same on every visit', () => {
  const first = random(2.5);
  assert.deepEqual([first(), first()], [seeded(2500)(), (() => { const again = seeded(2500); again(); return again(); })()]);
  assert.equal(noise(3, 4), noise(3, 4));
  for (let i = 0; i < 50; i += 1) {
    const value = noise(i * 0.37, i * 0.91);
    assert.ok(value >= 0 && value < 1);
  }
});
