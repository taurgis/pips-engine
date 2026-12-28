/**
 * @file Leaves that come down now and then, lie a moment and are gone. In calm
 * motion none falls.
 */

import { chance, drawing, turnAt } from './drawing.js';
import { COLOURS, LEAVES, SPEED, fallingAt, makeLeaf, paintLeaf } from './leaf.js';

const LIES_S = 2.5;
const QUIET_S = 3;

/**
 * @param {object} options
 * @param {[number, number]} options.from the left end of the strip they let go from
 * @param {[number, number]} options.to the right end
 * @param {number} options.drop how far they fall
 * @param {number} [options.count]
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function leaves({ from, to, drop, count = 6, size = 1, seed = 1 }) {
  const drawn = drawing((marks) => Array.from({ length: count }, (_, i) => (
    makeLeaf(marks, i % LEAVES.length, COLOURS[(i + Math.floor(chance(seed, i) * COLOURS.length)) % COLOURS.length]))));
  const falls = drop / (SPEED * size);
  const period = falls + LIES_S + QUIET_S;
  let shown = '';

  function paint(i, t, calm) {
    const { n, u } = turnAt(t, chance(seed, i, -1) * period, period);
    const x = from[0] + (to[0] - from[0]) * chance(seed, i, n);
    const top = from[1] + (to[1] - from[1]) * chance(seed, i, n);
    const leaf = {
      x: 0, top: 0, z: i * 0.004, phase: chance(seed, i + count, n) * 6, sway: 0.16,
      tumbles: chance(seed, i + 2 * count, n) < 0.3, side: chance(seed, i + 3 * count, n) < 0.5 ? -1 : 1,
    };
    const falling = fallingAt(leaf, Math.min(u, falls));
    // `fallingAt` works in units of its own: `size` is put on round where it let go.
    const k = Math.min(u, falls) / falls;
    const at = /** @type {[number, number, number]} */ ([x + falling.at[0] * size, top - k * drop, falling.at[2]]);
    const lies = u >= falls;
    // Gone: folded away to nothing.
    const gone = calm || u > falls + LIES_S;
    paintLeaf(drawn.array, drawn.parts[i], at, lies ? leaf.side * 1.3 : falling.turn, gone ? 0 : (lies ? 0.8 : falling.wide), gone ? 0 : size);
  }

  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      for (let i = 0; i < count; i += 1) paint(i, t, calm);
      drawn.done();
      return true;
    },
    dispose: drawn.dispose,
  };
}
