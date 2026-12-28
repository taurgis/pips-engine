/**
 * @file Clumps of reeds that stand in the shallows and lean with the wind, more
 * the higher up: a gust goes along the bank, one clump after the other. In calm
 * motion they stand straight.
 */

import { chance, drawing, moving } from './drawing.js';
import { oval } from './flat.js';
import { write } from './sheet.js';

const GREENS = ['#57a45a', '#3f8a4a'];
const HEAD = '#6b3f27';
const BLADE = [[-1, 0], [1, 0], [0.55, 0.6], [0, 1], [-0.55, 0.6]];
/** Blades to a clump; every third one carries a head. */
const BLADES = 7;

/**
 * @param {object} options
 * @param {([number, number] | [number, number, number])[]} options.clumps where each stands, and how tall
 * @param {number} [options.tall] how tall a clump is that does not say
 * @param {number} [options.seed]
 */
export function reeds({ clumps, tall = 0.9, seed = 1 }) {
  const drawn = drawing((marks) => clumps.flatMap(([x, y, high = tall], c) => (
    Array.from({ length: BLADES }, (_, i) => {
      const n = c * BLADES + i;
      const blade = {
        x: x + (i - 3) * 0.08 + chance(seed, n) * 0.06,
        y: y - chance(seed, n, 1) * 0.06,
        high: high * (0.6 + chance(seed, n, 2) * 0.5),
        phase: chance(seed, n, 3) * 6,
        z: i * 0.002,
      };
      return {
        ...blade,
        piece: marks.add(BLADE, GREENS[i % 2]),
        head: i % 3 === 1 ? marks.add(oval(0, 0, 1, 1, 10), HEAD) : null,
      };
    }))));

  return moving(drawn, (t, calm) => {
    for (const blade of drawn.parts) {
      const bend = calm ? 0 : Math.sin(t * 1.3 - blade.x * 2 + blade.phase * 0.3) * 0.13 + Math.sin(t * 0.5) * 0.04;
      write(drawn.array, blade.piece, (x, y) => [blade.x + x * 0.045 + bend * y * y * blade.high, blade.y + y * blade.high, blade.z]);
      if (!blade.head) continue;
      const at = blade.x + bend * 0.6 * blade.high;
      write(drawn.array, blade.head, (x, y) => [at + x * 0.046, blade.y + 0.78 * blade.high + y * 0.13, blade.z + 0.02]);
    }
  });
}
