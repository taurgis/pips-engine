/** The sums of movement, feet that stay where they stand and legs that reach them (src/creatures/). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Bone, Vector3 } from 'three';
import { feetOf, leg, legParts, pawAt, pawsOf, setLeg } from '../../src/creatures/four-legs.js';
import { outward, walker } from '../../src/creatures/gait.js';
import { arch, blink, chance, during, ease, fidget, flight, track } from '../../src/creatures/motion.js';
import { banded, eye, limb } from '../../src/creatures/shapes.js';
import { DETAIL, merge } from '../../src/look/geo.js';

test('the sums start and end where they say', () => {
  assert.equal(ease(1, 2, 0), 0);
  assert.equal(ease(1, 2, 3), 1);
  assert.equal(ease(1, 2, 1.5), 0.5);
  assert.equal(during(0, 4, 2), 1);
  assert.equal(during(0, 4, 4), 0);
  assert.equal(arch(0, 2, 1), 1);
  assert.equal(track(5, [[0, 1], [2, 3]]), 3);
  assert.deepEqual(flight(1, [[0, 0, 0, 0], [1, 2, 3, 4], [2, 0, 0, 0]]), [2, 3, 4]);
  assert.equal(chance(1, 2), chance(1, 2));
});

test('a small thing now and then, and a blink, from the time and the seed alone', () => {
  const doings = [['look', 0.5], ['wag', 0.4]];
  assert.deepEqual(fidget(7.3, 2, doings), fidget(7.3, 2, doings));
  for (let t = 0; t < 20; t += 0.05) {
    const open = blink(t, 1);
    assert.ok(open >= 0.1 - 1e-9 && open <= 1, `${open}`);
  }
});

test('a foot that is down does not move in the world', () => {
  const feet = { a: { at: [0.1, 0.2], phase: 0 }, b: { at: [-0.1, -0.2], phase: 0.3 } };
  const walk = walker({ stride: 0.4, duty: 0.6, lift: 0.1, perRadian: 0.2, feet }, [
    { from: 0, to: 4, way: [{ x: 0, z: 0, turn: 0 }, { x: 0, z: 2, turn: 0 }, { x: 1, z: 2, turn: 1.5 }] },
  ]);
  let before = walk(0);
  let held = 0;
  for (let t = 1 / 60; t <= 4; t += 1 / 60) {
    const now = walk(t);
    for (const [name, { at }] of Object.entries(feet)) {
      if (before.feet[name][1] || now.feet[name][1]) continue;
      const place = (w) => outward(w, [at[0] + w.feet[name][0], at[1] + w.feet[name][2]]);
      const [a, b] = [place(before), place(now)];
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9, `${name} slid at ${t}`);
      held += 1;
    }
    before = now;
  }
  assert.ok(held > 100);
  const end = walk(5);
  [[end.x, 1], [end.z, 2], [end.turn, 1.5]].forEach(([is, should]) => assert.ok(Math.abs(is - should) < 1e-9, `${is}`));
});

test('four legs from a hip to a paw of its own, which stands where it is put', () => {
  const legs = [['FL', 0.1, 0.2], ['FR', -0.1, 0.2], ['BL', 0.1, -0.2], ['BR', -0.1, -0.2]]
    .map(([key, x, z], i) => leg(key, [x, 0.3, z], [x, 0, z], i / 8));
  assert.deepEqual(pawsOf(legs), ['pawFL', 'pawFR', 'pawBL', 'pawBR']);
  assert.deepEqual(Object.keys(feetOf(legs)), ['FL', 'FR', 'BL', 'BR']);
  const parts = legParts(legs, DETAIL.saver, { fur: '#884422', thick: 0.05, size: [0.06, 0.03, 0.08], claw: '#222222' });
  assert.equal(parts.length, 8);
  assert.equal(parts[1].details.length, 3);

  const [first] = legs;
  const bone = { legFL: new Bone(), pawFL: new Bone() };
  bone.legFL.position.fromArray(first.hip);
  const at = pawAt(first, [0, 0, 0.1]);
  setLeg(bone, first, first.hip, at);
  assert.deepEqual(bone.pawFL.position.toArray(), at);
  // The end of the leg is at the ankle above the sole.
  bone.legFL.updateMatrix();
  const end = new Vector3(0, first.ankle - first.hip[1], 0).applyMatrix4(bone.legFL.matrix);
  assert.ok(end.distanceTo(new Vector3(at[0], at[1] + first.ankle, at[2])) < 1e-9);
  // Lifted to a point of its own it is there.
  assert.deepEqual(pawAt(first, [0, 0, 0], 1, [0, 0.4, 0.3]), [0, 0.4, 0.3]);
});

test('a shape keeps what it was made from', () => {
  const [white] = eye({ at: [0.1, 0.5, 0.2], r: 0.05, look: [1, 0, 1] }, DETAIL.high);
  assert.equal(white.userData.made.of, 'blob');
  assert.deepEqual(white.userData.made.c, [0.1, 0.5, 0.2]);
  assert.equal(white.userData.made.paint, '#fdfdf7');
  assert.equal(white.userData.made.turn.length, 4);
  const arm = limb([[0, 0, 0], [0, 0.2, 0]], 0.04, '#884422', DETAIL.high);
  assert.equal(arm.userData.made.of, 'tube');
  assert.equal(arm.userData.made.path.length, 2);
  const bands = banded({ c: [0, 0, 0], r: [0.1, 0.1, 0.2], sides: 8, rows: 6, bands: [[0.5, '#000000'], [1, '#ffd000']] });
  assert.equal(bands.length, 2);
  assert.ok(merge(bands).getAttribute('inkNormal'));
});
