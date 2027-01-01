/**
 * @file The soft shade on the ground under a thing: it multiplies what lies there,
 * towards blue, darkest where the thing stands. No light and no shadow map.
 */

import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, MultiplyBlending } from 'three';

/** [how far out, how much shade], from the middle to the rim. */
const RINGS = [[0, 1], [0.4, 0.93], [0.66, 0.58], [0.85, 0.21], [1, 0]];

/**
 * A flat disc of radius 1 on the xz plane, of `7 * around` triangles.
 *
 * @param {number[]} lean [x, z] the rim is drawn out, away from the sun
 * @param {number} dark
 * @param {number} around
 */
function disc([leanX, leanZ], dark, around) {
  const at = [];
  const colour = [];
  const index = [];
  for (const [r, much] of RINGS) {
    for (let i = 0; i < around; i++) {
      const turn = (i / around) * Math.PI * 2;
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
    for (let i = 0; i < around; i++) {
      const j = (i + 1) % around;
      const [a, b, c, d] = [k * around + i, k * around + j, (k + 1) * around + i, (k + 1) * around + j];
      // Seen from above. In the middle `a` and `b` are one point, so one of the two is nothing.
      index.push(a, d, c);
      if (k > 0) index.push(a, b, d);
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
 * @param {number} [options.around] how many sides: fewer where a game counts its triangles
 */
export function contactShade({ lean = [0.25, -0.08], dark = 0.74, depthTest = true, around = 24 } = {}) {
  const key = `${lean} ${dark} ${around}`;
  let geometry = discs.get(key);
  if (!geometry) discs.set(key, geometry = disc(lean, dark, around));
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
