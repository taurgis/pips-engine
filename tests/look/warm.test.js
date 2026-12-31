/** What is warmed is really drawn, and afterwards everything is as it was; the steps come one by one. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Scene } from 'three';
import { createWarmUp, warmDraw } from '../../src/look/warm.js';

const look = new MeshBasicMaterial();
const renderer = (render = () => {}) => ({ shadowMap: {}, setScissorTest() {}, setScissor() {}, render });

test('one part is drawn alone, hidden and empty ones too, and then all is as it was', () => {
  const scene = new Scene();
  const other = new Mesh(new BoxGeometry(), look);
  const hidden = new Group();
  hidden.visible = false;
  const nobody = new InstancedMesh(new BoxGeometry(), look, 4);
  nobody.count = 0;
  nobody.visible = false;
  hidden.add(nobody);
  scene.add(other, hidden);

  let seen;
  warmDraw(renderer(() => { seen = [other.visible, hidden.visible, nobody.visible, nobody.count]; }), scene, null, nobody);

  assert.deepEqual(seen, [false, true, true, 1]);
  assert.deepEqual([other.visible, hidden.visible, nobody.visible, nobody.count, nobody.frustumCulled],
    [true, false, false, 0, true]);
});

test('a mesh that holds the warmed part, such as a bush round its ink line, is shown again after', () => {
  const scene = new Scene();
  const bush = new Mesh(new BoxGeometry(), look);
  const ink = new Mesh(new BoxGeometry(), look);
  bush.add(ink);
  scene.add(bush);

  warmDraw(renderer(), scene, null, ink);

  assert.deepEqual([bush.visible, ink.visible], [true, true]);
});

test('a fault while drawing leaves all as it was too', () => {
  const scene = new Scene();
  const other = new Mesh(new BoxGeometry(), look);
  const part = new Mesh(new BoxGeometry(), look);
  scene.add(other, part);
  let scissor = false;
  const broken = { ...renderer(() => { throw new Error('a fault'); }), setScissorTest: (on) => { scissor = on; } };

  assert.throws(() => warmDraw(broken, scene, null, part), /a fault/);
  assert.deepEqual([other.visible, part.frustumCulled, scissor], [true, true, false]);
});

/** Frames and timers that the test moves on. */
function browser() {
  const frames = [];
  const timers = [];
  globalThis.window = /** @type {any} */ ({
    requestAnimationFrame: (run) => frames.push(run),
    setTimeout: (run) => timers.push(run),
    performance: { now: () => 0 },
  });
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  return async () => {
    await settle();
    frames.splice(0).forEach((run) => run());
    await settle();
    timers.splice(0).forEach((run) => run());
    await settle();
  };
}

test('one step after each frame and pause, and a promise is waited for', async (t) => {
  t.after(() => { delete globalThis.window; });
  const next = browser();
  const done = [];
  let finish;
  const warmUp = createWarmUp(() => [
    () => done.push(1),
    () => new Promise((resolve) => { done.push(2); finish = resolve; }),
    () => done.push(3),
  ]);
  warmUp.start();
  assert.deepEqual(done, [], 'the screen is drawn first');
  await next();
  assert.deepEqual(done, [1]);
  await next();
  assert.deepEqual(done, [1, 2]);
  await next();
  assert.deepEqual(done, [1, 2], 'still waiting for the second');
  finish();
  await next();
  assert.deepEqual(done, [1, 2, 3]);
});

test('a stop is for good as far as start goes; resume goes on where it stopped, and what is asked for comes first', async (t) => {
  t.after(() => { delete globalThis.window; });
  const next = browser();
  const done = [];
  const warmUp = createWarmUp(() => [() => done.push(1), () => done.push(2), () => done.push(3)]);
  warmUp.start();
  await next();
  warmUp.stop();
  await next();
  warmUp.start();
  for (let i = 0; i < 4; i++) await next();
  assert.deepEqual(done, [1]);
  warmUp.first([() => done.push('first')]);
  warmUp.resume();
  for (let i = 0; i < 5; i++) await next();
  assert.deepEqual(done, [1, 'first', 2, 3]);
});

test('stopped before it was started, it never starts', async (t) => {
  t.after(() => { delete globalThis.window; });
  const next = browser();
  let asked = 0;
  const warmUp = createWarmUp(() => { asked += 1; return [() => {}]; });
  warmUp.stop();
  warmUp.start();
  for (let i = 0; i < 3; i++) await next();
  assert.equal(asked, 0);
});

test('started again after the last step, it asks for the plan anew', async (t) => {
  t.after(() => { delete globalThis.window; });
  const next = browser();
  const done = [];
  const warmUp = createWarmUp(() => [() => done.push(done.length)]);
  warmUp.start();
  for (let i = 0; i < 3; i++) await next();
  warmUp.start();
  for (let i = 0; i < 3; i++) await next();
  assert.deepEqual(done, [0, 1]);
});

test('a step that fails ends the preparation and nothing else', async (t) => {
  t.after(() => { delete globalThis.window; });
  const warn = t.mock.method(console, 'warn', () => {});
  const next = browser();
  const done = [];
  const warmUp = createWarmUp(() => [() => { throw new Error('boom'); }, () => done.push(2)]);
  warmUp.start();
  for (let i = 0; i < 3; i++) await next();
  assert.deepEqual(done, []);
  assert.equal(warn.mock.callCount(), 1);
});
