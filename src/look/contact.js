/**
 * @file The soft shade on the ground under a thing: it multiplies what lies there,
 * towards blue, darkest where the thing stands. No light and no shadow map.
 */

import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, MultiplyBlending } from 'three';

/** [how far out, how much shade], from the middle to the rim. */
const RINGS = [[0, 1], [0.4, 0.93], [0.66, 0.58], [0.85, 0.21], [1, 0]];
const AROUND = 24;

/**
 * A flat disc of radius 1 on the xz plane.
 *
 * @param {number[]} lean [x, z] the rim is drawn out, away from the sun
 * @param {number} dark
 */
function disc([leanX, leanZ], dark) {
  const at = [];
  const colour = [];
  const index = [];
  for (const [r, much] of RINGS) {
    for (let i = 0; i < AROUND; i++) {
      const turn = (i / AROUND) * Math.PI * 2;
      const x = Math.cos(turn) * r;
      const z = Math.sin(turn) * r;
      // More on the side it leans to than on the other.
      const far = r * r;
      at.push(x + far * leanX * (x * leanX > 0 ? 1 : 0.55), 0, z + far * leanZ);
      const a = much * dark;
      colour.push(1 - a, 1 - a * 0.88, 1 - a * 0.58, 1);
    }
  }
  for (let k = 0; k < RINGS.length - 1; k++) {
    for (let i = 0; i < AROUND; i++) {
      const j = (i + 1) % AROUND;
      const [a, b, c, d] = [k * AROUND + i, k * AROUND + j, (k + 1) * AROUND + i, (k + 1) * AROUND + j];
      // Seen from above.
      index.push(a, d, c, a, b, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 4));
  geometry.setIndex(index);
  return geometry;
}

/** @type {Map<string, BufferGeometry>} */
const discs = new Map();
/** @type {Map<boolean, MeshBasicMaterial>} */
const paints = new Map();

/**
 * A new shade; place it just above the ground and give it the size of the foot
 * with `scale.set(rx, 1, rz)`. Its shape and paint are shared with the others.
 *
 * @param {Object} [options]
 * @param {number[]} [options.lean] [x, z]: the sun of a board stands front left, so right and back
 * @param {number} [options.dark] 0 to 1, how much of the red goes where it is darkest
 * @param {boolean} [options.depthTest] false where the ground is a picture without depth
 */
export function contactShade({ lean = [0.25, -0.08], dark = 0.74, depthTest = true } = {}) {
  const key = `${lean} ${dark}`;
  let geometry = discs.get(key);
  if (!geometry) discs.set(key, geometry = disc(lean, dark));
  let material = paints.get(depthTest);
  if (!material) {
    paints.set(depthTest, material = new MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, depthTest, toneMapped: false,
      blending: MultiplyBlending, premultipliedAlpha: true,
    }));
  }
  const mesh = new Mesh(geometry, material);
  mesh.name = 'contact shade';
  return mesh;
}
