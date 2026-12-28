/** @file Shapes of `look/geo.js` for a place, put together. */

import { BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Glues shapes that need no more work: flat ones, or ones that have their ink
 * directions already. Much the quicker way: `merge` of `look/geo.js` works those
 * out again for every point. Where only some have ink directions, the others get
 * none. The parts are freed.
 *
 * @param {any[]} parts
 */
export function glue(parts) {
  const list = parts.map((g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()])));
  if (list.some((g) => g.attributes.inkNormal)) {
    for (const g of list) {
      if (!g.attributes.inkNormal) g.setAttribute('inkNormal', new BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    }
  }
  const merged = mergeGeometries(list, false);
  for (const part of list) part.dispose();
  return merged;
}
