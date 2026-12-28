/**
 * @file Light on water: thin wavy lines that drift a little, come and go. They
 * lie in their own x and y, so a game lays them flat on its water. In calm
 * motion they are there and do not move.
 */

import { chance, drawing, moving } from './drawing.js';
import { write } from './sheet.js';

/** Steps along a line. */
const STEPS = 12;

/** A ribbon from 0 to 1: the outline that `paint` bends and thickens. */
const RIBBON = Array.from({ length: (STEPS + 1) * 2 }, (_, i) => {
  const u = i <= STEPS ? i / STEPS : (2 * STEPS + 1 - i) / STEPS;
  return [u, i <= STEPS ? 0.02 : -0.02];
});

/** Its faces, step by step from one side to the other, so that they stay inside it when it bends. */
const STRIP = Array.from({ length: STEPS }, (_, i) => {
  const back = 2 * STEPS + 1 - i;
  return [[i, back, back - 1], [i, back - 1, i + 1]];
}).flat();

/**
 * @param {object} options
 * @param {[number, number][]} options.spots where each line starts: keep them off the board
 * @param {number} [options.long] how long a line is, about
 * @param {string} [options.colour]
 * @param {number} [options.opacity]
 * @param {number} [options.seed]
 */
export function glints({ spots, long = 0.9, colour = '#c9fff2', opacity = 0.5, seed = 1 }) {
  const drawn = drawing((marks) => spots.map(() => Object.assign(marks.add(RIBBON, colour), { faces: STRIP })), { opacity });
  const lines = spots.map(([x, y], i) => ({ x, y, long: long * (0.6 + 0.7 * chance(seed, i)), phase: chance(seed, i, 1) * 6 }));

  return moving(drawn, (t, calm) => {
    lines.forEach((line, i) => {
      const x = line.x + Math.sin(t * 0.6 + line.phase) * 0.16;
      const y = line.y + Math.cos(t * 0.45 + line.phase) * 0.06;
      const bright = calm ? 0.7 : 0.5 + 0.5 * Math.sin(t * 1.4 + line.phase * 2);
      write(drawn.array, drawn.parts[i], (u, side) => {
        const bend = Math.sin(u * 7 + t * 2.2 + line.phase) * 0.04;
        const thick = Math.sin(u * Math.PI) * 0.024 * bright;
        return [x + u * line.long, y + bend + (side > 0 ? thick : -thick), 0];
      });
    });
  });
}
