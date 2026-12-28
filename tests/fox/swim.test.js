/** A fox that swims (swim.js): cheering under water he swims a round. On land nothing is different. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createPip } from '../../src/fox/Pip.js';
import { SWIM } from '../../src/fox/swim.js';
import { assertStill, holding } from '../../testing/still.js';

const run = (pip, seconds, each = () => {}) => {
  for (let t = 0; t < seconds; t += 1 / 60) {
    pip.update(1 / 60);
    each(t);
  }
};
const where = (pip, name) => {
  pip.group.updateMatrixWorld(true);
  return pip.bones[name].getWorldPosition(new Vector3());
};
const snapshot = (pip) => {
  pip.group.updateMatrixWorld(true);
  return Object.values(pip.bones).map((bone) => bone.matrixWorld.elements.map((value) => value.toFixed(6)).join());
};
const PAWS = ['pawL', 'pawR', 'toesL', 'toesR'];
const swimmer = (under = 1) => {
  const pip = createPip({ preset: 'saver', swim: SWIM });
  pip.setWet(under);
  return pip;
};

test('on land a swimmer is the same as a fox that does not swim', () => {
  const pips = [createPip({ preset: 'saver' }), createPip({ preset: 'saver', swim: SWIM })];
  for (const mood of /** @type {const} */ (['cheer', 'wave', 'point', null])) {
    for (const pip of pips) pip.setPose(mood);
    for (let i = 0; i < 240; i++) {
      for (const pip of pips) {
        if (i === 100) pip.hop();
        pip.update(1 / 60);
      }
      if (i % 20 === 0) assert.deepEqual(snapshot(pips[1]), snapshot(pips[0]), `${mood} ${i}`);
    }
  }
});

test('cheering under water he swims a round off the floor, looking at the child, and comes back', () => {
  const pip = swimmer();
  const seat = where(pip, 'head');
  const face = new Vector3();
  const sides = [0, 0];
  let highest = 0;
  pip.setPose('cheer');
  run(pip, SWIM.long + 1, (t) => {
    highest = Math.max(highest, Math.min(...PAWS.map((name) => where(pip, name).y)));
    const back = where(pip, 'head').sub(where(pip, 'pelvis'));
    const aside = Math.atan2(back.x, back.z);
    sides[0] = Math.min(sides[0], aside);
    sides[1] = Math.max(sides[1], aside);
    pip.bones.head.getWorldDirection(face);
    assert.ok(face.z > 0.85, `he looks away from the child at ${t.toFixed(2)}: ${face.z.toFixed(2)}`);
  });
  assert.ok(highest > 0.45, `he swims ${highest} over the floor`);
  assert.ok(sides[0] < -0.6 && sides[1] > 0.6, `turned from ${sides}`);
  assert.ok(where(pip, 'head').distanceTo(seat) < 0.12, 'back in his seat');
});

test('a cheer that is ended at once still swims its one round', () => {
  const pip = swimmer();
  pip.setPose('cheer');
  run(pip, 1.3);
  pip.setPose(null);
  run(pip, 5);
  assert.equal(pip.landed, 1);
  assert.equal(pip.pose, 'idle');
});

test('with something round his head he only bobs when he hops', () => {
  const height = (under) => {
    const pip = swimmer(under);
    pip.setGuard({ up: 0.2, ahead: 0, radius: 0.3, tucked: 1 });
    let most = 0;
    const low = where(pip, 'pelvis').y;
    pip.hop();
    run(pip, 1.5, () => {
      most = Math.max(most, where(pip, 'pelvis').y - low);
      assert.ok(Math.abs(pip.bones.pelvis.parent.parent.rotation.z) < 1e-6, 'he does not lean as in a leap of joy');
    });
    return most;
  };
  assert.ok(height(1) > 0.02 && height(1) < 0.5, `${height(1)}`);
});

test('in calm motion the round stands still at its best moment', () => {
  const pip = swimmer();
  pip.setCalm(true);
  pip.setPose('cheer');
  run(pip, 0.6);
  const still = holding(pip);
  run(pip, 8, () => assertStill(pip, still));
  assert.ok(Math.min(...PAWS.map((name) => where(pip, name).y)) > 0.2, 'afloat');
});
