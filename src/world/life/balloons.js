/**
 * @file Bunches of three balloons on their strings, tied where `bunches` says.
 * They bob and lean in the moving air. In calm motion they hang still.
 */

import { chance, drawing, moving } from './drawing.js';
import { oval } from './flat.js';
import { write } from './sheet.js';

const COLOURS = ['#ee5a5a', '#4aa8ea', '#f6c33c', '#e879b4', '#4cc3a0'];
const RIM = '#3b2a2f';
const STRING = '#5a4550';
/** Half the width of a string. */
const THREAD = 0.008;

/**
 * @param {object} options
 * @param {[number, number][]} options.bunches where each bunch is tied
 * @param {number} [options.size]
 * @param {number} [options.seed] also says which colours a bunch has
 */
export function balloons({ bunches, size = 1, seed = 1 }) {
  const first = Math.floor(chance(seed, 0, 9) * COLOURS.length);
  const drawn = drawing((marks) => bunches.flatMap(([x, y], b) => [-1, 0, 1].map((side) => {
    const n = b * 3 + side + 1;
    return {
      x, y, side,
      up: (side === 0 ? 1.02 : 0.76) + chance(seed, n) * 0.08,
      phase: chance(seed, n, 1) * 6,
      // The higher one hangs behind the other two.
      z: b * 0.02 + (side === 0 ? 0.002 : 0.008),
      string: marks.add([[0, 0], [1, 0], [1, 1], [0, 1]], STRING),
      rim: marks.add(oval(0, 0, 0.18, 0.22, 18), RIM),
      body: marks.add(oval(0, 0, 0.16, 0.2, 18), COLOURS[(first + n) % COLOURS.length]),
      shine: marks.add(oval(-0.06, 0.07, 0.035, 0.06, 8), '#ffffff'),
      knot: marks.add([[-0.04, -0.25], [0.04, -0.25], [0, -0.19]], RIM),
    };
  })));

  return moving(drawn, (t, calm) => {
    for (const balloon of drawn.parts) {
      const { x, y, side, up, phase, z } = balloon;
      const sway = calm ? 0 : Math.sin(t * 1.1 + phase) * 0.07 + Math.sin(t * 0.37) * 0.05;
      const bob = calm ? 0 : Math.sin(t * 1.7 + phase) * 0.035;
      const tilt = calm ? 0 : Math.sin(t * 1.1 + phase) * 0.1;
      const cx = x + (side * 0.27 + sway) * size;
      const cy = y + (up + bob) * size;
      const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
      // From where it is tied to the knot.
      const low = cy - 0.22 * size;
      write(drawn.array, balloon.string, (u, v) => [(v ? cx : x) + (u ? THREAD : -THREAD) * size, v ? low : y, z - 0.001]);
      [balloon.rim, balloon.body, balloon.shine, balloon.knot].forEach((piece, layer) => {
        write(drawn.array, piece, (px, py) => [cx + (px * c - py * s) * size, cy + (px * s + py * c) * size, z + layer * 0.0005]);
      });
    }
  });
}
