/**
 * @file Flower buds that open at a tap and close again after a while. In calm
 * motion a bud is open or shut at once.
 */

import { makeBud, paintBud } from './bud.js';
import { drawing } from './drawing.js';

const OPEN_S = 1.6;
const STAYS_S = 9;
const COLOURS = ['#c79bff', '#ff9bc0'];

/**
 * @param {object} options
 * @param {[number, number][]} options.spots the foot of each flower's head
 * @param {number} [options.size]
 * @returns {import('./drawing.js').LifeThing & { tap(i: number, t: number): void }}
 */
export function buds({ spots, size = 1 }) {
  const drawn = drawing((marks) => spots.map((_, i) => makeBud(marks, COLOURS[i % COLOURS.length])));
  drawn.mesh.scale.setScalar(size);
  const tapped = spots.map(() => -Infinity);
  let shown = '';
  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const open = tapped.map((at) => {
        const since = t - at;
        if (since < 0 || since > STAYS_S + OPEN_S) return 0;
        if (calm) return since < STAYS_S ? 1 : 0;
        return Math.max(0, Math.min(1, since / OPEN_S, (STAYS_S + OPEN_S - since) / OPEN_S));
      });
      const stamp = open.join(' ');
      if (stamp === shown) return false;
      shown = stamp;
      spots.forEach(([x, y], i) => paintBud(drawn.array, drawn.parts[i], [x / size, y / size, i * 0.05], open[i]));
      drawn.done();
      return true;
    },
    tap(i, t) {
      tapped[i] = t;
    },
    dispose: drawn.dispose,
  };
}
