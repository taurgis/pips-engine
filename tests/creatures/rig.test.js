/** A creature of one mesh: its bones, its going over and what a game may hang into it (src/creatures/rig.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BufferAttribute, Vector3 } from 'three';
import { BLEND_S, createRigged, shaping, straight } from '../../src/creatures/rig.js';
import { blob, DETAIL } from '../../src/look/geo.js';

/** A ball with a head that nods when tapped and walks on in its day. */
function ball(more = {}) {
  return {
    long: 2, sounds: [], arrive: { long: 1, from: [0, 0, 0], sounds: [] },
    build: (detail) => [
      () => [{ name: 'root', pivot: [0, 0, 0] }, {
        name: 'body', in: 'root', pivot: [0, 0.2, 0], blend: ['head', 0.3, 0.4],
        shapes: [blob({ c: [0, 0.2, 0], r: [0.2, 0.2, 0.2], seg: detail.small }, '#c08040')],
      }],
      () => [{
        name: 'head', in: 'body', pivot: [0, 0.4, 0],
        shapes: [blob({ c: [0, 0.45, 0], r: [0.1, 0.1, 0.1], seg: detail.tiny }, '#c08040')],
        details: [blob({ c: [0, 0.47, 0.1], r: [0.02, 0.02, 0.02], seg: detail.tiny }, '#101010')],
      }],
    ],
    moves: ({ bone, lay }) => (b, { what, t, calm }) => {
      const p = { nod: what === 'act' ? 0.6 : 0, x: what === 'live' && !calm ? t * 0.5 : 0 };
      lay(p);
      bone.head.rotation.x = p.nod;
      bone.root.position.x = p.x;
    },
    ...more,
  };
}

function shapeOf(kind) {
  let shape;
  for (const step of shaping(kind, DETAIL.saver, 'saver', (made) => { shape = made; })) step();
  return shape;
}

const headOf = (creature) => creature.object.getObjectByName('head');

test('one step for each list of parts, then the solid, then the line', () => {
  assert.equal(shaping(ball(), DETAIL.saver, 'saver', () => {}).length, 4);
});

test('a mesh and its ink line on the same bones, under the names a game gives', () => {
  const creature = createRigged(ball(), shapeOf(ball()), { name: 'guest' });
  const [mesh, ink] = creature.object.children;
  assert.equal(mesh.name, 'guest');
  assert.equal(ink.name, 'guest ink');
  assert.equal(ink.userData.ink, true);
  assert.equal(mesh.skeleton, ink.skeleton);
  // Details are drawn and get no line.
  assert.ok(mesh.geometry.getAttribute('position').count > ink.geometry.getAttribute('position').count);
  assert.equal(createRigged(ball(), shapeOf(ball())).object.children[0].name, 'creature');
  creature.poke(1);
  creature.dispose();
});

test('the neck goes over from the body to the head', () => {
  let solid;
  for (const step of shaping(ball(), DETAIL.high, 'high', (made) => { solid = made.solid; })) step();
  const weight = solid.getAttribute('skinWeight');
  let between = 0;
  for (let i = 0; i < weight.count; i += 1) if (weight.getY(i) > 0.01 && weight.getY(i) < 0.99) between += 1;
  assert.ok(between > 0);
});

test('a shape that brings its own joints keeps them', () => {
  const kind = ball({
    build: () => [() => {
      const geometry = blob({ c: [0, 0.2, 0], r: [0.2, 0.2, 0.2], seg: DETAIL.saver.tiny }, '#ffffff');
      const count = geometry.getAttribute('position').count;
      const index = new Uint16Array(count * 4).map((_, i) => [0, 1, 2, 0][i % 4]);
      const weight = new Float32Array(count * 4).map((_, i) => [0.5, 0.25, 0.25, 0][i % 4]);
      geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
      geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
      return [{ name: 'root', pivot: [0, 0, 0] }, { name: 'body', in: 'root', pivot: [0, 0.2, 0] }, {
        name: 'head', in: 'body', pivot: [0, 0.4, 0], shapes: [geometry],
      }];
    }],
  });
  const { solid } = shapeOf(kind);
  assert.deepEqual([...solid.getAttribute('skinIndex').array.slice(0, 4)], [0, 1, 2, 0]);
  assert.deepEqual([...solid.getAttribute('skinWeight').array.slice(0, 4)], [0.5, 0.25, 0.25, 0]);
});

test('what it does goes over into the next thing, and straight begins anew', () => {
  const creature = createRigged(ball(), shapeOf(ball()));
  creature.pose('live', 1);
  creature.pose('act', 0);
  assert.ok(Math.abs(headOf(creature).rotation.x) < 1e-9, 'it starts from how it stood');
  creature.pose('act', BLEND_S / 2);
  const half = headOf(creature).rotation.x;
  assert.ok(half > 0.1 && half < 0.5, `halfway: ${half}`);
  creature.pose('act', BLEND_S);
  assert.ok(Math.abs(headOf(creature).rotation.x - 0.6) < 1e-9);
  creature.dispose();
});

test('calm motion and arriving begin at once', () => {
  const creature = createRigged(ball(), shapeOf(ball()));
  creature.pose('act', 0);
  creature.pose('act', 0.1, true);
  assert.equal(headOf(creature).rotation.x, 0);
  creature.pose('arrive', 0);
  assert.equal(creature.object.getObjectByName('root').position.x, 0);
  creature.dispose();
});

test('a game may give its own way of going over, told once that it is the first picture', () => {
  const told = [];
  const goOver = (rigged) => {
    const usual = straight(rigged);
    assert.equal(rigged.bones.length, 3);
    return (t, since, first) => {
      told.push(first);
      return usual(t, since, first);
    };
  };
  const creature = createRigged(ball(), shapeOf(ball()), { goOver });
  creature.pose('live', 1);
  for (const t of [0, 0.1, 0.2, 0.5, 0.6]) creature.pose('act', t);
  assert.deepEqual(told, [true, false, false, false]);
  creature.dispose();
});

test('something can be laid over the numbers, with the time that passed and how fast it went', () => {
  const seen = [];
  const overlay = (p, { dt, speed, calm }) => {
    seen.push([Math.round(dt * 100) / 100, Math.round(speed * 100) / 100, calm]);
    p.nod += 0.2;
  };
  const creature = createRigged(ball(), shapeOf(ball()), { overlay });
  seen.length = 0;
  for (const t of [1, 1.1, 1.2]) creature.pose('live', t);
  assert.deepEqual(seen.at(-1), [0.1, 0.5, false]);
  assert.ok(Math.abs(headOf(creature).rotation.x - 0.2) < 1e-9);
  creature.pose('live', 1.3, true);
  assert.deepEqual(seen.at(-1), [0, 0.5, true]);
  creature.dispose();
});

test('where a point of it has gone', () => {
  let found;
  const kind = ball({ moves: ({ bone, where }) => () => { bone.root.position.x = 1; found = where('head', [0, 0.45, 0]); } });
  createRigged(kind, shapeOf(kind)).dispose();
  assert.ok(new Vector3(...found).distanceTo(new Vector3(1, 0.45, 0)) < 1e-6, `${found}`);
});
