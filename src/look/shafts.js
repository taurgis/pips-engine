/**
 * @file Soft shafts of light from above, as under water or through a window: one
 * draw call, light that is added to what lies behind. No shader of its own and no
 * texture, only colours at the corners. They stand still, so a game that draws
 * what stands still once pays for them once.
 */

import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial } from 'three';

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * @param {Object} options
 * @param {number[][]} options.list one shaft each: `[x, width, lean, strength]`, in the mesh's own units.
 *   It starts `width` wide at `top` and ends `lean` to the side at `low`.
 * @param {number} [options.top]
 * @param {number} [options.low]
 * @param {number} [options.z]
 * @param {number} [options.spread] how many times wider a shaft is at its foot
 * @param {string} [options.colour]
 * @param {number} [options.alpha] of the strongest
 * @param {number} [options.across] steps from side to side
 * @param {number} [options.down] steps from top to foot
 * @param {boolean} [options.depthTest] false where what is behind is a picture without depth
 * @param {number} [options.order] render order
 */
export function createShafts({
  list, top = 5, low = 0, z = 0, spread = 1.8, colour = '#ffffff', alpha = 0.3, across = 6, down = 4,
  depthTest = true, order = 0,
}) {
  const at = [];
  const colours = [];
  const index = [];
  const tint = new Color(colour);
  list.forEach(([x, width, lean, strength], n) => {
    const first = n * (across + 1) * (down + 1);
    for (let row = 0; row <= down; row++) {
      // 1 at the top, 0 at the foot: the light dies out on the way down.
      const high = 1 - row / down;
      const wide = width * (1 + (spread - 1) * (1 - high));
      for (let column = 0; column <= across; column++) {
        const over = column / across;
        at.push(x + lean * (1 - high) + (over - 0.5) * wide, low + (top - low) * high, z);
        const much = Math.sin(over * Math.PI) ** 2 * smooth(0, 0.75, high) * strength * alpha;
        colours.push(tint.r, tint.g, tint.b, much);
      }
    }
    for (let row = 0; row < down; row++) {
      for (let column = 0; column < across; column++) {
        const a = first + row * (across + 1) + column;
        const b = a + across + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 4));
  geometry.setIndex(index);
  const material = new MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, depthTest, toneMapped: false,
    side: DoubleSide, blending: AdditiveBlending, fog: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = 'shafts';
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return {
    mesh,
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}
