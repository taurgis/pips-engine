/**
 * @file What the living things of a background share: a drawing that is written
 * anew when it moves, and chance that is the same at the same time. Each thing
 * is `{ object, update(t, calm), dispose() }`: a flat drawing in its own x and y,
 * facing +z, which the game places and turns to its camera. `update` takes the
 * time in seconds and says whether the picture changed; it may be asked any
 * time, in any order.
 */

import { DoubleSide, Mesh, MeshBasicMaterial } from 'three';
import { seeded } from '../random.js';
import { sheet } from './sheet.js';

/**
 * @typedef {object} LifeThing
 * @property {Mesh} object the drawing, for the game to place
 * @property {(t: number, calm?: boolean) => boolean} update the picture at `t` seconds; whether it changed
 * @property {() => void} dispose frees it
 */

/** A number from 0 up to 1 that is always the same for the same whole numbers. */
export const chance = (seed, i, n = 0) => seeded(Math.imul(seed + 1, 7919) + Math.imul(i + 1, 104729) + Math.imul(n + 1, 1299709))();

/** Which turn it is at `t`, and how far in, for turns of `period` seconds that began `offset` before 0. */
export function turnAt(t, offset, period) {
  const n = Math.floor((t + offset) / period);
  return { n, u: t + offset - n * period };
}

/**
 * @template P
 * @param {(marks: ReturnType<typeof sheet>) => P} make adds the pieces
 * @param {object} [how]
 * @param {number} [how.opacity] below 1: the drawing lets what is behind it through
 */
export function drawing(make, { opacity = 1 } = {}) {
  const marks = sheet();
  const parts = make(marks);
  const geometry = marks.build();
  const material = new MeshBasicMaterial({
    vertexColors: true, side: DoubleSide, transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
  });
  const mesh = new Mesh(geometry, material);
  // Its corners move: a sphere round them would be out of date.
  mesh.frustumCulled = false;
  const position = geometry.getAttribute('position');
  const colour = geometry.getAttribute('color');
  return {
    parts,
    mesh,
    array: /** @type {Float32Array} */ (position.array),
    colours: /** @type {Float32Array} */ (colour.array),
    done(recoloured = false) {
      position.needsUpdate = true;
      if (recoloured) colour.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * A drawing whose whole picture follows from the time.
 * @param {ReturnType<typeof drawing>} drawn
 * @param {(t: number, calm: boolean) => void} paint draws it at `t` seconds, at rest in calm motion
 * @returns {LifeThing}
 */
export function moving(drawn, paint) {
  let shown = '';
  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      paint(calm ? 0 : t, calm);
      drawn.done();
      return true;
    },
    dispose: drawn.dispose,
  };
}
