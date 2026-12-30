/** Pip on a way through tunnels and ladders (travel.js, travel-moves.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { createPip } from '../../src/fox/Pip.js';
import { standing } from '../../src/fox/poses.js';
import { paw } from '../../src/fox/sheet.js';
import { DUTY, PHASE, STRIDE, TRAVEL_SIZE, travelSheet } from '../../src/fox/travel.js';
import { TRAVEL, travelWith } from '../../src/fox/travel-moves.js';

/** @type {import('../../src/fox/travel.js').How[]} */
const HOWS = ['stand', 'go', 'turn', 'gather', 'curl', 'ball', 'leap', 'peek', 'climb', 'nest', 'cheer'];

/** A Pip that travels, placed as a game does it, and his paws in world units. */
function traveller({ calm = false, sits = false, travel = TRAVEL } = {}) {
  const pip = createPip({ travel, sits });
  pip.setCalm(calm);
  const holder = new Group();
  holder.scale.setScalar(TRAVEL_SIZE);
  holder.add(pip.group);
  return {
    pip,
    /** `pose` in world units. */
    step(/** @type {any} */ pose) {
      pip.act(pose.how, pose.k, {
        turn: 0, ...pose, x: (pose.x ?? 0) / TRAVEL_SIZE, y: (pose.y ?? 0) / TRAVEL_SIZE, z: (pose.z ?? 0) / TRAVEL_SIZE,
      });
      pip.update(1 / 60);
    },
    paws() {
      holder.updateMatrixWorld(true);
      return ['pawL', 'pawR', 'toesL', 'toesR'].map((name) => pip.bones[name].getWorldPosition(new Vector3()));
    },
  };
}

test('every pose is a whole sheet, also under a roof and in calm motion', () => {
  const keys = Object.keys(travelSheet('stand'));
  for (const how of HOWS) {
    for (const k of [0, 0.5, 1]) {
      for (const low of [0, 1]) {
        const sheet = travelSheet(how, k, { low, far: 0.3, y: 0.2, turn: 0.4, calm: low === 1 });
        assert.deepEqual(Object.keys(sheet).filter((key) => !Number.isFinite(sheet[key])), [], `${how} ${k} ${low}`);
        assert.ok(keys.every((key) => key in sheet), `${how} lacks a number`);
      }
    }
  }
});

test('walking, a paw he stands on does not slide', () => {
  for (const calm of [false, true]) {
    const made = traveller({ calm });
    let far = 0;
    const step = () => {
      made.step({ how: 'go', k: 1, low: 1, far, z: far });
    };
    for (let i = 0; i < 60; i++) { far += 0.02; step(); }
    let worst = 0;
    const stood = [null, null, null, null];
    for (let i = 0; i < 200; i++) {
      far += 0.014;
      step();
      made.paws().forEach(({ z }, n) => {
        const round = (far / STRIDE + [PHASE.L, PHASE.R, PHASE.R, PHASE.L][n]) % 1;
        if (round < 0.02 || round > DUTY - 0.02) stood[n] = null;
        else {
          stood[n] ??= z;
          worst = Math.max(worst, Math.abs(z - stood[n]));
        }
      });
    }
    assert.ok(worst <= 0.02, `calm ${calm}: a paw slides ${worst.toFixed(3)}`);
  }
});

test('with `sits` he points without getting up, with the paw on that side', () => {
  for (const [name, x] of [['pawL', 3], ['pawR', -3]]) {
    const made = traveller({ sits: true });
    made.step({ how: 'stand' });
    const before = made.paws();
    made.pip.look([x, 1, -1]);
    made.pip.setPose('point');
    for (let i = 0; i < 90; i++) made.step({ how: 'stand' });
    const paws = made.paws();
    const lifted = name === 'pawL' ? 0 : 1;
    assert.ok(paws[lifted].y > before[lifted].y + 0.15, `${name} is up`);
    assert.ok(paws[1 - lifted].y < 0.06, 'the other stands');
    assert.ok(paws[2].y < 0.06 && paws[3].y < 0.06, 'he sits');
    made.pip.setPose(null);
    for (let i = 0; i < 90; i++) made.step({ how: 'stand' });
    assert.ok(made.paws()[lifted].y < 0.06, `${name} is down again`);
  }
});

test('a cheer on the way can be ended only after its leaps', () => {
  const made = traveller();
  made.pip.setPose('cheer');
  for (let i = 0; i < 60; i++) made.step({ how: 'stand' });
  made.pip.setPose(null);
  for (let i = 0; i < 400; i++) made.step({ how: 'stand' });
  assert.equal(made.pip.landed, 2);
  assert.equal(made.pip.pose, 'idle');
});

test('a game has him do something of its own, between the ways he knows', () => {
  /** @type {any[]} */
  const asked = [];
  const reach = (/** @type {number} */ k, /** @type {any} */ more) => {
    asked.push([k, more.high, more.calm]);
    const s = standing();
    paw(s, 'fL', 0.05, 0.024 + more.high * k, 0.2);
    return s;
  };
  const made = traveller({ travel: travelWith({ reach }) });
  const plain = traveller();
  for (let i = 0; i < 60; i++) { made.step({ how: 'stand' }); plain.step({ how: 'stand' }); }
  assert.deepEqual(made.paws(), plain.paws(), 'his other ways are the same');
  for (let i = 0; i <= 60; i++) made.step({ how: 'reach', k: i / 60, high: 0.3 });
  assert.deepEqual(asked.at(-1), [1, 0.3, false]);
  assert.ok(made.paws()[0].y > 0.3, 'the paw is up');
  assert.ok(made.paws()[1].y < 0.06, 'the other stands');
  // Past its end he stays at its end.
  made.step({ how: 'reach', k: 1.4, high: 0.3 });
  assert.equal(asked.at(-1)[0], 1);
  for (let i = 0; i < 60; i++) made.step({ how: 'stand' });
  assert.ok(made.paws()[0].y < 0.06, 'and it is down again');
});
