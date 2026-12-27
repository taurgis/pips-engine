/**
 * @file A nightcap with a bobble, worn on the crown and fallen to the animal's
 * left (`anchors.crown`). It moves with the head.
 */

import { blob, ring, soft, tube } from '../../look/geo.js';
import { part } from '../animal-parts.js';

const SEG = {
  high: { sides: 8, steps: 8, ring: [5, 12], bobble: [8, 6] },
  balanced: { sides: 6, steps: 5, ring: [3, 9], bobble: [6, 4] },
  saver: { sides: 4, steps: 3, ring: [3, 6], bobble: [4, 3] },
};

/** @param {{ color?: string, brim?: string, bobble?: string }} [colours] @returns {import('../animals.js').Extra} */
export function nightcap({ color = '#ff7fa0', brim = '#d9557c', bobble = '#fffdf6' } = {}) {
  return {
    name: `nightcap ${color} ${brim} ${bobble}`,
    parts(preset, { crown: [x, y, z] }) {
      const seg = SEG[preset];
      const shade = soft(color);
      const cloth = [shade.dark, shade.light];
      /** The path from the brim, up and over to the side. */
      const path = [[x, y - 0.035, z - 0.03], [x + 0.035, y + 0.06, z - 0.06], [x + 0.12, y + 0.065, z - 0.07], [x + 0.19, y, z - 0.06]];
      return [
        part('head', ring({ c: [x, y - 0.022, z - 0.032], radius: 0.082, tube: 0.022, rot: [Math.PI / 2 - 0.3, 0, 0], seg: seg.ring }, soft(brim))),
        part('head', tube({
          path, steps: seg.steps, sides: seg.sides,
          radius: (t) => 0.086 - 0.066 * t,
          color: (t, theta, out) => out.copy(cloth[0]).lerp(cloth[1], 0.5 + 0.5 * Math.sin(theta)),
        })),
        part('head', blob({ c: [x + 0.2, y - 0.022, z - 0.06], r: [0.042, 0.042, 0.042], seg: seg.bobble }, soft(bobble))),
      ];
    },
  };
}
