/** His knees and elbows from one thing to the next: none whips across his leg, and a raised paw comes down. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPip } from '../../src/fox/Pip.js';
import { TRAVEL } from '../../src/fox/travel-moves.js';
import { SIZE } from '../../src/fox/shape.js';

const DT = 1 / 60;
/** For each leg: shoulder or hip, elbow or knee, wrist or hock, paw. */
const LEGS = ['L', 'R'].flatMap((side) => [['upper', 'fore', 'hand', 'paw'], ['thigh', 'shank', 'foot', 'toes']]
  .map((names) => names.map((name) => name + side)));
const at = (pip, name) => pip.bones[name].position.clone().divideScalar(SIZE);

/** How much further a knee or elbow goes in one picture than its two ends do, at most, over the script.
 *  @param {[number, (pip: any, t: number) => void][]} script seconds, and what is asked of him in them */
function whips(script, options = {}) {
  const pip = createPip({ preset: 'saver', ...options });
  for (let i = 0; i < 60; i++) pip.update(DT);
  let was = null;
  let most = 0;
  for (const [seconds, ask] of script) {
    for (let i = 0; i < Math.round(seconds / DT); i++) {
      ask(pip, i * DT);
      pip.update(DT);
      const now = LEGS.map((leg) => leg.map((name) => at(pip, name)));
      was?.forEach(([root, mid, end, paw], l) => {
        const [r, m, e, p] = now[l];
        most = Math.max(most, m.distanceTo(mid) - r.distanceTo(root) - Math.max(e.distanceTo(end), p.distanceTo(paw)));
      });
      was = now;
    }
  }
  pip.dispose();
  return most;
}

const mood = (next) => (/** @type {any} */ pip, /** @type {number} */ t) => { if (t === 0) pip.setPose(next); };
const act = (how, long) => (/** @type {any} */ pip, /** @type {number} */ t) => {
  pip.act(how, Math.min(1, t / long), { x: 0, y: how === 'climb' ? t * 0.6 : 0, z: 0, turn: 0, far: how === 'go' ? t * 0.9 : 0 });
};

test('no knee or elbow whips across when he cheers, points, pushes and sits down again', () => {
  for (const [first, then] of [['cheer', null], ['point', 'cheer'], ['wave', null], ['heave', 'point'], ['shake', 'wave']]) {
    const most = whips([[2.2, mood(first)], [2.5, mood(then)]]);
    assert.ok(most < 0.05, `${first}, then ${then}: ${most.toFixed(3)}`);
  }
});

test('nor on his way, from one thing to the next', () => {
  for (const [first, then] of [['go', 'peek'], ['climb', 'gather'], ['nest', 'go'], ['climb', 'go'], ['cheer', 'stand']]) {
    const most = whips([[1.2, act(first, 1.2)], [1.2, act(then, 1.2)]], { travel: TRAVEL });
    assert.ok(most < 0.05, `${first}, then ${then}: ${most.toFixed(3)}`);
  }
});

test('after a wave his paw comes down in many pictures, not in three', () => {
  const pip = createPip({ preset: 'saver' });
  for (let i = 0; i < 60; i++) pip.update(DT);
  pip.setPose('wave');
  for (let i = 0; i < 120; i++) pip.update(DT);
  let was = at(pip, 'pawL');
  assert.ok(was.y > 0.2, `held up: ${was.y}`);
  pip.setPose(null);
  let most = 0;
  for (let i = 0; i < 60; i++) {
    pip.update(DT);
    const now = at(pip, 'pawL');
    most = Math.max(most, now.distanceTo(was));
    was = now;
  }
  pip.dispose();
  assert.ok(most < 0.045, `furthest in one picture: ${most}`);
  assert.ok(was.y < 0.05, `down again: ${was.y}`);
});
