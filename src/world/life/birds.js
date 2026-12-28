/**
 * @file One or two birds that stand where they are and do a little now and
 * then: a robin bobs and hops, a dunnock flicks its wings and shuffles along.
 * In calm motion they stand still.
 */

import { makeBird, paintBird } from './bird.js';
import { drawing, turnAt } from './drawing.js';

const TURN_S = 4.5;
const LONG = { flick: 0.45, shuffle: 1, bob: 1.2, hop: 0.4 };
/** How far a shuffle goes to each side. */
const STEP = 0.05;

const clamp = (k) => Math.max(0, Math.min(1, k));
const ease = (k) => clamp(k) * clamp(k) * (3 - 2 * clamp(k));

/** How a bird is, `u` seconds into its turn `n`. */
export function birdPose(kind, n, u, facing) {
  const pose = { wing: 0, tail: 0, bob: 0, step: /** @type {[number, number]} */ ([0, 0]), lift: 0, shift: 0 };
  const doing = kind === 'robin' ? (n & 1 ? 'bob' : 'hop') : (n & 1 ? 'flick' : 'shuffle');
  const busy = u < LONG[doing];
  if (kind === 'dunnock') {
    // It shuffles one way, and the next time back.
    const way = (((n >> 1) & 1) ? -1 : 1);
    pose.shift = doing === 'shuffle' ? way * STEP * (2 * ease(u) - 1) : way * STEP;
    if (doing === 'shuffle' && busy) {
      const k = clamp(u);
      const front = way * facing;
      pose.step = [Math.sin(clamp(k * 2) * Math.PI) * 0.035 * front, Math.sin(clamp(k * 2 - 1) * Math.PI) * 0.035 * front];
      pose.bob = 0.45 * Math.sin(k * Math.PI);
    }
  }
  if (!busy) return pose;
  if (doing === 'flick') {
    pose.wing = Math.abs(Math.sin((u / 0.45) * Math.PI * 2)) * 0.3;
    pose.tail = Math.abs(Math.sin((u / 0.45) * Math.PI * 3)) * 0.35;
  } else if (doing === 'bob') {
    pose.bob = Math.abs(Math.sin((u / 1.2) * Math.PI * 2));
    pose.tail = pose.bob * 0.3;
  } else if (doing === 'hop') {
    const k = clamp(u / 0.4);
    pose.lift = Math.sin(k * Math.PI) * 0.07;
    pose.bob = k < 0.15 || k > 0.85 ? 0.5 : 0;
    pose.wing = pose.lift * 2;
  }
  return pose;
}

/**
 * @param {object} options
 * @param {{ at: [number, number], kind: keyof typeof import('./bird.js').BIRDS, facing: 1|-1 }[]} options.perches
 * @param {number} [options.size]
 */
export function birds({ perches, size = 1 }) {
  const drawn = drawing((marks) => perches.map(({ kind }) => makeBird(marks, kind)));
  let shown = '';
  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      perches.forEach(({ at, kind, facing }, i) => {
        const { n, u } = calm ? { n: 0, u: TURN_S } : turnAt(t, (i * TURN_S) / perches.length, TURN_S);
        const pose = birdPose(kind, n, u, facing);
        paintBird(drawn.array, drawn.parts[i], { ...pose, at: [at[0] + pose.shift * size, at[1], i * 0.05], facing }, 1.5 * size);
      });
      drawn.done();
      return true;
    },
    dispose: drawn.dispose,
  };
}
