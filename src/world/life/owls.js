/**
 * @file A tawny owl that sits and now and then blinks, tips its head or looks
 * round. In calm motion it sits and looks ahead.
 */

import { chance, drawing, turnAt } from './drawing.js';
import { makeOwl, paintOwl } from './owl.js';

const TURN_S = 4;
const SWING_S = 0.45;
const HOLD_S = 1.1;
const BLINK_S = 0.34;
const TIP_S = 1.5;

const ease = (k) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** What the owl does `u` seconds into its turn `n`. */
export function owlPose(seed, n, u) {
  const pose = { turn: 0, shut: 0, bob: 0 };
  const which = chance(seed, 0, n);
  if (which < 0.4) {
    if (u < BLINK_S) pose.shut = Math.sin((u / BLINK_S) * Math.PI);
  } else if (which < 0.65) {
    if (u < TIP_S) pose.bob = Math.sin((u / TIP_S) * Math.PI * 2);
  } else {
    // One quick swing, a while held still, and back.
    const far = (chance(seed, 1, n) < 0.5 ? -1 : 1) * (0.7 + chance(seed, 2, n) * 0.5);
    pose.turn = far * (ease(u / SWING_S) - ease((u - SWING_S - HOLD_S) / SWING_S));
    const back = u - 2 * SWING_S - HOLD_S;
    if (back >= 0 && back < BLINK_S) pose.shut = Math.sin((back / BLINK_S) * Math.PI);
  }
  return pose;
}

/**
 * @param {object} options
 * @param {[number, number]} [options.at] where its feet are
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function owl({ at = [0, 0], size = 1, seed = 1 } = {}) {
  const drawn = drawing((marks) => makeOwl(marks));
  let shown = '';
  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const { n, u } = turnAt(t, 0, TURN_S);
      const pose = calm ? { turn: 0, shut: 0, bob: 0 } : owlPose(seed, n, u);
      const stamp = `${pose.turn} ${pose.shut} ${pose.bob}`;
      if (stamp === shown) return false;
      shown = stamp;
      paintOwl(drawn.array, drawn.parts, { at: [at[0], at[1], 0], size: 1.08 * size, ...pose });
      drawn.done();
      return true;
    },
    dispose: drawn.dispose,
  };
}
