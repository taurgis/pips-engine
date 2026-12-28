/**
 * @file A large swimmer that goes by now and then: the turtle or the jellyfish,
 * from one point to another in its own x and y, facing +z. Seen through water it
 * takes its colour and lets it through, and has no ink line. In calm motion it
 * hangs still halfway.
 */

import { Box3, Color, Group, Vector3 } from 'three';
import { turnAt } from './drawing.js';
import { animalMaterial, buildShape, createRigged, fixSkinNormals } from './swim-rig.js';

/** The material of one that is seen through water, or the shared one. */
function seenIn(colour, tint, opacity) {
  if (!colour && opacity >= 1) return animalMaterial;
  const material = animalMaterial.clone();
  material.onBeforeCompile = fixSkinNormals;
  material.customProgramCacheKey = animalMaterial.customProgramCacheKey;
  if (colour) material.color.set('#ffffff').lerp(new Color(colour), tint);
  if (opacity < 1) Object.assign(material, { transparent: true, opacity });
  return material;
}

/**
 * @param {import('./swim-rig.js').Kind} kind `turtle` or `jellyfish`
 * @param {object} options
 * @param {[number, number]} options.from where it comes in, best out of sight
 * @param {[number, number]} options.to where it is gone again, best out of sight
 * @param {number} [options.length] how long or high it is drawn
 * @param {number} [options.speed] units a second
 * @param {number} [options.quiet] seconds before it comes again
 * @param {import('../../look/types.js').QualityPreset} [options.preset]
 * @param {string | null} [options.colour] of the water it is seen through
 * @param {number} [options.tint] how much of that colour it takes
 * @param {number} [options.opacity]
 */
export function swimmer(kind, {
  from, to, length = 1.4, speed = 0.45, quiet = 10, preset = 'balanced', colour = null, tint = 0.45, opacity = 1,
}) {
  const animal = createRigged(kind, buildShape(kind, preset), { at: [0, 0, 0], floor: 0 });
  // Measured as it swims, so that each gets the size asked for.
  animal.pose('pass', 0);
  animal.object.updateMatrixWorld(true);
  const mesh = /** @type {import('three').SkinnedMesh} */ (animal.object.getObjectByName('animal'));
  mesh.skeleton.update();
  mesh.computeBoundingBox();
  const box = new Box3().copy(/** @type {Box3} */ (mesh.boundingBox));
  const size = box.getSize(new Vector3());
  const middle = box.getCenter(new Vector3());
  const scale = length / Math.max(size.x, size.y);
  const material = seenIn(colour, tint, opacity);
  mesh.material = material;
  mesh.castShadow = false;
  const ink = /** @type {import('three').Object3D} */ (animal.object.getObjectByName('animal ink'));
  ink.visible = material === animalMaterial;

  const object = new Group();
  const holder = new Group();
  const inner = new Group();
  inner.add(animal.object);
  holder.add(inner);
  object.add(holder);
  inner.scale.setScalar(scale);
  const way = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const dir = to[0] >= from[0] ? 1 : -1;
  inner.position.set(-middle.x * scale, -middle.y * scale, -middle.z * scale);
  const long = way / speed;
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
      holder.visible = k < 1;
      holder.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + (calm ? 0 : Math.sin(t * 0.8) * 0.04), 0);
      animal.pose('pass', calm ? 0 : t, calm, dir);
      return true;
    },
    dispose() {
      animal.dispose();
      if (material !== animalMaterial) material.dispose();
    },
  };
}
