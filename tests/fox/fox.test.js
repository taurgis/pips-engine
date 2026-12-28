/**
 * The fox that all Pip games share (src/fox/): his shape, his legs, and what holds
 * in every pose.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { FIDGETS, HOPS, POSES, STILL } from '../../src/fox/gestures.js';
import { createMotion } from '../../src/fox/motion.js';
import { createPip, pipSteps } from '../../src/fox/Pip.js';
import { STAMP } from '../../src/fox/data.js';
import { createLife } from '../../src/fox/life.js';
import { dice } from '../../src/fox/springs.js';
import { FELT_S } from '../../src/fox/touch.js';
import { NAMES, pipGeometry } from '../../src/fox/shape.js';
import { stamp } from '../../tools/pip-fox/build.mjs';
import { assertStill, holding } from '../../testing/still.js';

const run = (pip, seconds, each = () => {}, step = 1 / 60) => {
  for (let t = 0; t < seconds; t += step) {
    pip.update(step);
    each(t);
  }
};
const where = (pip, name) => {
  pip.group.updateMatrixWorld(true);
  return pip.bones[name].getWorldPosition(new Vector3());
};

/** Every part of a leg, with the bone at its far end. */
const LEGS = ['L', 'R'].flatMap((side) => [['upper', 'fore'], ['fore', 'hand'], ['hand', 'paw'], ['thigh', 'shank'], ['shank', 'foot'], ['foot', 'toes']]
  .map(([a, b]) => [`${a}${side}`, `${b}${side}`]));
const lengths = (pip) => LEGS.map(([a, b]) => pip.bones[a].position.distanceTo(pip.bones[b].position));

/** Everything that can be asked of him, one after another; `each` is called every picture. */
function everything(pip, each) {
  const step = (seconds) => run(pip, seconds, each);
  step(3);
  for (const mood of ['talk', 'wave', 'oops', 'tired', 'shake', 'cheer']) {
    pip.setPose(mood);
    step(4);
    pip.setPose(null);
    step(1);
  }
  for (const at of [[-4, 0, 1], [3, 1, -3], [0, 0, -3], [1, 3, 2]]) {
    pip.look(at);
    pip.setPose('point');
    step(4.5);
  }
  pip.look(null);
  pip.holds(true);
  step(1);
  pip.setPose('heave');
  step(2);
  pip.holds(false);
  step(0.6);
  for (const how of /** @type {const} */ (['gather', 'leap'])) {
    for (let k = 0; k <= 1; k += 0.05) {
      pip.act(how, k);
      step(1 / 30);
    }
  }
  pip.act('stand');
  step(0.2);
  pip.act(null);
  step(1);
}

test('every pose has a moment for calm motion, and asks only for things that Pip has', () => {
  assert.deepEqual(Object.keys(POSES).sort(), Object.keys(STILL).sort());
  const channels = new Set([...Object.keys(createMotion().at), 'wag', 'wagSpeed']);
  const moves = [...Object.values(POSES), ...Object.values(FIDGETS).map(({ move }) => move)];
  for (const move of moves) {
    for (let t = 0; t < 9; t += 0.13) {
      for (const now of [{ air: 0, wet: 0, side: 1, aim: null }, { air: 1, wet: 1, side: -1, aim: [-0.6, 0.8, 0] }]) {
        const want = Object.fromEntries([...channels].map((name) => [name, 0]));
        move(want, t, now);
        for (const [name, value] of Object.entries(want)) {
          assert.ok(channels.has(name), name);
          assert.ok(Number.isFinite(value), name);
        }
      }
    }
  }
});

test('his skin is made from the shapes as they are now', () => {
  assert.equal(STAMP, stamp(), 'run `npm run pip`');
});

test('every vertex hangs wholly on bones that exist, and Battery saver has a coarser shape', () => {
  const triangles = {};
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const geometry = pipGeometry(preset);
    const { skinIndex, skinWeight } = geometry.attributes;
    for (let i = 0; i < skinIndex.count; i++) {
      const sum = [0, 1, 2, 3].reduce((all, k) => all + skinWeight.getComponent(i, k), 0);
      assert.ok(Math.abs(sum - 1) < 0.01, `weights ${sum}`);
      for (let k = 0; k < 4; k++) assert.ok(skinIndex.getComponent(i, k) < NAMES.length);
    }
    // what is drawn: all of him, and the ink line once more
    triangles[preset] = (geometry.index.count + geometry.userData.line) / 3;
  }
  assert.ok(triangles.saver < 2900, `saver ${triangles.saver}`);
  assert.ok(triangles.balanced < 13000, `balanced ${triangles.balanced}`);
  assert.ok(triangles.high < 26500, `high ${triangles.high}`);
});

test('made in steps he is the same as made at once', () => {
  const at = createPip().group.getObjectByName('pip').geometry.attributes.position.array;
  for (const step of pipSteps('balanced')) step();
  assert.deepEqual(createPip().group.getObjectByName('pip').geometry.attributes.position.array, at);
});

test('no leg is ever drawn more than a quarter longer than it is', () => {
  const pip = createPip({ preset: 'saver', chin: 0.3 });
  const rest = lengths(createPip({ preset: 'saver' }));
  everything(pip, () => {
    lengths(pip).forEach((long, i) => assert.ok(long < rest[i] * 1.25, `${LEGS[i][0]} ${(long / rest[i]).toFixed(2)}`));
  });
});

test('nothing of him goes through the floor, whatever he does', () => {
  const pip = createPip({ preset: 'saver' });
  const skin = pip.group.getObjectByName('pip');
  const point = new Vector3();
  let picture = 0;
  everything(pip, () => {
    if (picture++ % 6) return;
    pip.group.updateMatrixWorld(true);
    for (let i = 0; i < skin.geometry.attributes.position.count; i += 3) {
      skin.getVertexPosition(i, point).applyMatrix4(skin.matrixWorld);
      assert.ok(point.y > -0.05, `${pip.pose}, picture ${picture}: ${point.y.toFixed(3)}`);
    }
  });
});

test('calm motion fades into a pose and then only breathes and blinks', () => {
  const pip = createPip();
  pip.setCalm(true);
  for (const pose of /** @type {const} */ (['cheer', 'point'])) {
    pip.setPose(pose);
    assert.ok(pip.busy);
    run(pip, 1);
    assert.ok(!pip.busy);
    const before = holding(pip);
    pip.perk();
    pip.hop();
    pip.say(2);
    // Shorter than a short mood lasts.
    run(pip, 2.5, () => assertStill(pip, before, pose));
  }
  pip.setPose(null);
  run(pip, 1);
  const chest = [];
  const lids = [];
  const skin = /** @type {any} */ (pip.group.getObjectByName('pip'));
  run(pip, 12, () => {
    chest.push(pip.bones.chest.scale.x);
    lids.push(skin.material[1].userData.uniforms.uLid.value.x);
  });
  assert.ok(Math.max(...chest) - Math.min(...chest) > 0.06, 'his breath can be seen');
  assert.ok(Math.min(...lids) === 0 && Math.max(...lids) === 1, 'he blinks');
});

test('a tap is answered in three ways in turn, one at a time, and in calm motion by his face', () => {
  const answer = (pip) => {
    pip.poke(1);
    run(pip, 0.6);
    const shown = holding(pip);
    // A second tap while he answers changes nothing.
    pip.poke(-1);
    run(pip, FELT_S);
    return shown.map(({ name, quaternion, position }) => `${name} ${[...quaternion.toArray(), ...position.toArray()].map((v) => v.toFixed(1))}`).join();
  };
  const pip = createPip({ preset: 'saver' });
  run(pip, 1);
  assert.equal(new Set([answer(pip), answer(pip), answer(pip)]).size, 3);
  pip.setCalm(true);
  run(pip, 1);
  const still = holding(pip);
  pip.poke(1);
  assert.ok(pip.busy);
  run(pip, FELT_S + 0.2, () => assertStill(pip, still));
  assert.ok(!pip.busy);
});

test('slow frames skip no hop, and end where quick frames end', () => {
  const hops = (step) => {
    const pip = createPip();
    pip.setPose('cheer');
    run(pip, HOPS.jump.every - 0.1, undefined, step);
    return pip.landed;
  };
  assert.equal(hops(0.1), HOPS.jump.at.length);
  assert.equal(hops(1 / 60), HOPS.jump.at.length);
});

test('a paw on the floor never slides: it steps', () => {
  const pip = createPip({ preset: 'saver', seed: 3 });
  const names = ['pawL', 'pawR', 'toesL', 'toesR'];
  // The end of a leg tips about its toes, and he sways: what counts is what is left of the way it goes.
  let before = names.map((name) => where(pip, name));
  const calmly = (seconds) => run(pip, seconds, () => {
    const now = names.map((name) => where(pip, name));
    now.forEach((at, i) => {
      if (at.y > 0.085 || before[i].y > 0.085 || Math.abs(at.y - before[i].y) > 0.0008) return;
      const slid = Math.hypot(at.x - before[i].x, at.z - before[i].z);
      assert.ok(slid < 0.012, `${names[i]} slid ${slid.toFixed(4)} in a sixtieth, ${pip.pose}`);
    });
    before = now;
  });
  calmly(20);
  for (const mood of ['oops', 'tired', 'wave', 'shake', 'point']) {
    pip.setPose(mood);
    calmly(4);
    pip.setPose(null);
    calmly(2);
  }
});

test('whatever happens to him, he stays in one piece', () => {
  const names = ['talk', 'cheer', 'point', 'oops', 'tired', 'wave', 'shake', 'heave', null];
  let dice = 99;
  const random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
  const pip = createPip({ preset: 'saver', seed: 5 });
  for (let i = 0; i < 6000; i++) {
    if (random() < 0.02) pip.setPose(names[Math.floor(random() * names.length)]);
    if (random() < 0.02) pip.hop();
    if (random() < 0.01) pip.perk();
    if (random() < 0.01) pip.holds(random() < 0.5);
    if (random() < 0.01) pip.act(random() < 0.6 ? null : 'leap', random());
    if (random() < 0.02) pip.look(random() < 0.3 ? null : [random() * 10 - 5, random() * 6 - 3, random() * 10 - 5]);
    if (random() < 0.01) pip.setWet(random());
    pip.update(random() < 0.05 ? 0.1 : 1 / 60);
    const { head } = pip.bones;
    assert.ok(Math.abs(head.rotation.y) < 1.25 && Math.abs(head.rotation.x) < 0.8);
    for (const bone of Object.values(pip.bones)) {
      assert.ok(bone.position.length() < 2 && Number.isFinite(bone.quaternion.w), bone.name);
    }
  }
});

test('on his way no fidget starts, and the one that ran ends', () => {
  const life = createLife(dice(7), { foot: [0, 0, 0, 0] }, { side: new Float64Array(8), lift: new Float64Array(8) });
  const now = { pose: 'idle', looks: false, up: false, wet: 0, away: false };
  for (let t = 0; t < 40 && !life.state.fidget; t += 1 / 30) life.step(1 / 30, now);
  assert.ok(life.state.fidget, 'waiting, he fidgets');
  for (let t = 0; t < 40; t += 1 / 30) {
    life.step(1 / 30, { ...now, away: true });
    assert.equal(life.state.fidget, null);
  }
});
