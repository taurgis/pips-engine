/**
 * @file A snail that creeps a short way, looks about with its feelers, turns
 * round and creeps back. In calm motion it sits.
 */

import { chance, drawing, turnAt } from './drawing.js';
import { SNAIL_REACH, SNAIL_SPEED, makeSnail, paintSnail } from './snail.js';

const GO_S = SNAIL_REACH / SNAIL_SPEED;
const REST_S = 6;
const TURN_S = 1.8;
const ROUND_S = 2 * (GO_S + REST_S + TURN_S);

const ease = (k) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** Where the snail is and how, `u` seconds into its round: there, and after half a round back. */
export function snailPose(u) {
  const half = ROUND_S / 2;
  const back = u >= half;
  const s = back ? u - half : u;
  const way = back ? -1 : 1;
  const gone = Math.min(1, s / GO_S);
  const x = back ? SNAIL_REACH * (1 - gone) : SNAIL_REACH * gone;
  const turning = ease((s - GO_S - REST_S) / TURN_S);
  const resting = s >= GO_S && s < GO_S + REST_S;
  return {
    x,
    facing: way * (1 - 2 * turning),
    stalks: resting && (s % 3.1) > 2.6 ? 0.6 : 1,
    lift: resting ? 0.55 + Math.sin((s - GO_S) * 1.1) * 0.35 : 0.25 + Math.sin(turning * Math.PI) * 0.4,
    wave: s < GO_S ? (s * 0.9) % 1 : 0,
  };
}

/**
 * @param {object} options
 * @param {[number, number]} [options.at] where it starts, on the ground; it creeps to the right of here
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function snail({ at = [0, 0], size = 1, seed = 1 } = {}) {
  const drawn = drawing((marks) => makeSnail(marks));
  drawn.mesh.scale.setScalar(size);
  drawn.mesh.position.set(at[0], at[1], 0);
  const offset = chance(seed, 0) * ROUND_S;
  let shown = '';
  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      const pose = calm ? { x: 0, facing: 1, stalks: 1, lift: 0.4, wave: 0 } : snailPose(turnAt(t, offset, ROUND_S).u);
      paintSnail(drawn.array, drawn.parts, { ...pose, ground: 0, z: 0, out: 1 });
      drawn.done();
      return true;
    },
    dispose: drawn.dispose,
  };
}
