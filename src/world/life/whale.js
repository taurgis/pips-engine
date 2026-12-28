/**
 * @file A humpback that swims by under water, far off: it beats its flukes up
 * and down, slowly, and its body answers a little. It does not come up or blow.
 * In calm motion it hangs still halfway.
 */

import { Group, Mesh } from 'three';
import { sceneInk, sceneryMaterial } from '../../look/materials.js';
import { blob, DETAIL } from '../../look/geo.js';
import { JOINT, shapeOf } from './whale-shape.js';
import { turnAt } from './drawing.js';

/** Seconds for one beat of the flukes. */
const BEAT_S = 5.5;

/** A long, pale flipper from its root at [0, 0, 0] back, dark at the shoulder: a third of the body, as a humpback's. */
const flipper = (preset) => blob(
  { c: [-0.55, 0, 0], r: [0.58, 0.05, 0.14], seg: DETAIL[preset].small },
  (x, y, z, nx, ny, nz, out) => out.set(x > -0.15 ? '#3f627c' : '#c9dcdd'),
);

/**
 * @param {object} options
 * @param {[number, number, number]} options.from where it comes in, best out of sight
 * @param {[number, number, number]} options.to where it is gone again, best out of sight
 * @param {number} [options.long] seconds it takes
 * @param {number} [options.quiet] seconds before it comes again
 * @param {number} [options.size]
 * @param {import('../../look/types.js').QualityPreset} [options.preset]
 * @param {import('three').Material} [options.material] takes the colours of the corners
 * @param {import('three').Material | null} [options.ink] its line, or null for none
 */
export function whale({ from, to, long = 40, quiet = 10, size = 1, preset = 'balanced', material = sceneryMaterial, ink = sceneInk }) {
  const geometries = [...['body', 'tail'].map((name) => shapeOf(name, preset).clone()), flipper(preset)];
  const solid = (geometry) => {
    const mesh = new Mesh(geometry, material);
    if (ink) mesh.add(new Mesh(geometry, ink));
    return mesh;
  };
  const [body, tail] = geometries.map(solid);
  const flippers = [-1, 1].map((side) => {
    const mesh = solid(geometries[2]);
    mesh.position.set(0.75, -0.24, side * 0.42);
    mesh.rotation.set(side * 0.8, side * 0.35, 0.5, 'YZX');
    return mesh;
  });
  const object = new Group();
  const tip = new Group();
  const joint = new Group();
  joint.position.x = JOINT;
  joint.add(tail);
  tip.add(body, joint, ...flippers);
  object.add(tip);
  object.scale.setScalar(size);
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  object.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz)), 'YZX');
  let shown = '';

  return {
    object,
    /** @param {number} t @param {boolean} [calm] */
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      const { u } = turnAt(t, 0, long + quiet);
      const k = calm ? 0.5 : u / long;
      object.visible = k < 1;
      object.position.set(from[0] + dx * k, from[1] + dy * k, from[2] + dz * k);
      const beat = calm ? 0 : (t / BEAT_S) * Math.PI * 2;
      joint.rotation.z = calm ? 0 : Math.sin(beat) * 0.26;
      tip.rotation.z = calm ? 0 : Math.sin(beat - 1.3) * 0.045;
      for (const each of flippers) each.rotation.z = 0.5 + (calm ? 0 : Math.sin(beat - 2.2) * 0.1);
      return true;
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose();
    },
  };
}
