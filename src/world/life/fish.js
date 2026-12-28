/**
 * @file A school of small fish, seen from above, that passes now and then. Each
 * one swims as such a fish does: a wave goes down its body, small at the head
 * and wide at the tail, and the school keeps together without keeping step.
 * They lie in their own x and y, so a game lays them flat on its water. In calm
 * motion they hang still halfway.
 */

import { chance, drawing, moving, turnAt } from './drawing.js';
import { write } from './sheet.js';

/** Half the width along the body, from the nose to the root of the tail, in body lengths. */
const WIDTH = [0.012, 0.085, 0.12, 0.1, 0.062, 0.03, 0.018];
const STEPS = WIDTH.length - 1;
/** The body as `paint` bends it: along it, and which side. */
const BODY = [
  ...WIDTH.map((half, i) => [i / STEPS, half]),
  ...WIDTH.map((half, i) => [(STEPS - i) / STEPS, -WIDTH[STEPS - i]]),
];
const FACES = Array.from({ length: STEPS }, (_, i) => {
  const back = 2 * STEPS + 1 - i;
  return [[i, back, back - 1], [i, back - 1, i + 1]];
}).flat();
const TAIL = [[0.96, 0], [1.3, 0.11], [1.2, 0], [1.3, -0.11]];
/** Tail beats a second. */
const BEAT = 2.2;
const LENGTH = 0.3;
const QUIET_S = 4;
/** Where each swims in the school, behind and beside the first, in body lengths. */
const PLACES = [[0, 0], [1.1, 0.7], [1.2, -0.6], [2.3, 0.1], [2.4, 1.2], [2.6, -1.1], [3.6, 0.5], [3.8, -0.4], [4.9, 0.9]];

/**
 * @param {object} options
 * @param {[number, number]} options.from where the school comes in
 * @param {[number, number]} options.to where it is gone again
 * @param {number} [options.count] up to nine
 * @param {number} [options.size]
 * @param {number} [options.speed] units a second, for fish of size 1
 * @param {string} [options.colour]
 * @param {number} [options.opacity]
 * @param {number} [options.seed]
 */
export function fish({ from, to, count = 7, size = 1, speed = 0.5, colour = '#1d5870', opacity = 0.7, seed = 1 }) {
  const long = LENGTH * size;
  const drawn = drawing((marks) => PLACES.slice(0, count).map(([behind, aside], i) => ({
    behind: (behind + (chance(seed, i) - 0.5) * 0.4) * long,
    aside: (aside + (chance(seed, i, 1) - 0.5) * 0.3) * long,
    phase: chance(seed, i, 2) * 6,
    length: long * (0.85 + chance(seed, i, 3) * 0.3),
    z: i * 0.001,
    body: Object.assign(marks.add(BODY, colour), { faces: FACES }),
    tail: marks.add(TAIL, colour),
  })), { opacity });

  const path = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [ux, uy] = [(to[0] - from[0]) / path, (to[1] - from[1]) / path];
  // The last one is this far behind the first: they all have to arrive.
  const whole = path + Math.max(...drawn.parts.map((one) => one.behind));
  const pace = speed * size;
  const period = whole / pace + QUIET_S;

  return moving(drawn, (t, calm) => {
    const { u } = turnAt(t, 0, period);
    const lead = calm ? whole / 2 : u * pace;
    for (const one of drawn.parts) {
      const along = lead - one.behind;
      const weave = calm ? 0 : Math.sin(t * 0.7 + one.phase) * 0.25 * long;
      const x = from[0] + ux * along - uy * (one.aside + weave);
      const y = from[1] + uy * along + ux * (one.aside + weave);
      // Out of the water's dark at one end, and into it at the other.
      const shown = Math.min(1, Math.max(0, Math.min(along, path - along) / (path * 0.1)));
      const wave = (s) => (calm ? 0 : Math.sin(s * 5.6 - t * BEAT * Math.PI * 2 + one.phase) * (0.02 + 0.09 * s * s));
      const place = (s, side) => {
        const back = (s - 0.45) * one.length * shown;
        const off = (side + wave(s)) * one.length * shown;
        return [x - ux * back - uy * off, y - uy * back + ux * off, one.z];
      };
      write(drawn.array, one.body, place);
      write(drawn.array, one.tail, place);
    }
  });
}
