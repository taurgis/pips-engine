/**
 * @file Stars, leaves or drops that burst from the place where something
 * happened (GF1, docs/game-feel.md): one drawing of up to `most` flat shapes that
 * face the camera, rise, fall and shrink away. A game gives the shape and the
 * colours. The same numbers each time, so that a picture can be made twice. A
 * game leaves it out in calm motion.
 */
import {
  Color, DoubleSide, DynamicDrawUsage, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Shape, ShapeGeometry, Vector3,
} from 'three';

/** Each about one unit across. */
export const BURST_SHAPES = {
  star() {
    const shape = new Shape();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 ? 0.24 : 0.56;
      const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
      shape[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    return shape;
  },
  leaf() {
    const shape = new Shape();
    shape.moveTo(0, -0.55);
    shape.quadraticCurveTo(0.5, 0, 0, 0.55);
    shape.quadraticCurveTo(-0.5, 0, 0, -0.55);
    return shape;
  },
  drop() {
    const shape = new Shape();
    shape.moveTo(0, 0.6);
    shape.quadraticCurveTo(0.42, 0, 0.3, -0.25);
    shape.quadraticCurveTo(0, -0.62, -0.3, -0.25);
    shape.quadraticCurveTo(-0.42, 0, 0, 0.6);
    return shape;
  },
};

/** How fast the air takes the speed out of a piece. */
const DRAG = 2.2;

/** @typedef {[number, number, number]} Point */
/**
 * @typedef {Object} BurstHow
 * @property {number} [count] pieces at each place
 * @property {number} [size] of a piece, in the world
 * @property {number} [speed] how fast they leave, in the world a second
 * @property {number} [late] seconds between one place and the next
 * @property {number} [long] seconds a piece lives
 * @property {import('three').ColorRepresentation[]} [tint] a colour for each place, in place of the burst's own
 */

/**
 * @param {Object} options
 * @param {import('three').Object3D} options.parent what the pieces hang in; its place in the world is the origin
 * @param {import('three').Camera} options.camera whom they face
 * @param {keyof typeof BURST_SHAPES | import('three').Shape} [options.shape]
 * @param {import('three').ColorRepresentation[]} options.colours
 * @param {number} [options.pull] how hard they fall
 * @param {number} [options.most] pieces at once; the oldest go first
 */
export function createBurst({ parent, camera, shape = 'star', colours, pull = 4, most = 96 }) {
  const geometry = new ShapeGeometry(typeof shape === 'string' ? BURST_SHAPES[shape]() : shape, 4);
  // Over everything: a burst is never half behind the thing it came from.
  const material = new MeshBasicMaterial({ side: DoubleSide, toneMapped: false, depthTest: false, depthWrite: false, transparent: true });
  const mesh = new InstancedMesh(geometry, material, most);
  mesh.name = 'burst';
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 50;
  const paint = new Color();
  for (let i = 0; i < most; i += 1) mesh.setColorAt(i, paint.set(0xffffff));
  parent.add(mesh);

  /** @type {{ at: Point, vx: number, vy: number, size: number, spin: number,
   *           colour: import('three').ColorRepresentation, t: number, long: number }[]} */
  let bits = [];
  let n = 0;
  const rnd = () => {
    n += 1;
    const v = Math.sin(n * 91.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const matrix = new Matrix4();
  const facing = new Quaternion();
  const turn = new Quaternion();
  const place = new Vector3();
  const scale = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const front = new Vector3();
  const axis = new Vector3(0, 0, 1);

  return {
    mesh,
    get active() { return bits.length > 0; },
    /** @param {Point[]} points in the world, the first first @param {BurstHow} [how] */
    burst(points, { count = 10, size = 0.2, speed = 2.6, late = 0, long = 0.8, tint } = {}) {
      points.forEach((at, k) => {
        for (let i = 0; i < count; i += 1) {
          const angle = (i / count) * Math.PI * 2 + rnd() * 0.5;
          const v = speed * (0.7 + rnd() * 0.5);
          bits.push({
            at, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v + speed * 0.45,
            size: size * (0.7 + rnd() * 0.6), spin: (rnd() - 0.5) * 9,
            colour: tint?.[k] ?? colours[i % colours.length], t: -late * k, long: long * (0.8 + rnd() * 0.4),
          });
        }
      });
      if (bits.length > most) bits = bits.slice(-most);
    },
    clear() {
      bits = [];
      mesh.visible = false;
    },
    /** @param {number} dt seconds */
    update(dt) {
      if (!bits.length) {
        mesh.visible = false;
        return;
      }
      for (const bit of bits) bit.t += dt;
      bits = bits.filter((bit) => bit.t < bit.long);
      camera.matrixWorld.extractBasis(right, up, front);
      camera.getWorldQuaternion(facing);
      let shown = 0;
      for (const bit of bits) {
        if (bit.t < 0) continue;
        const way = (1 - Math.exp(-DRAG * bit.t)) / DRAG;
        place.set(...bit.at).addScaledVector(right, bit.vx * way).addScaledVector(up, bit.vy * way - (pull * bit.t * bit.t) / 2);
        const big = bit.size * Math.min(1, bit.t * 14) * Math.min(1, (bit.long - bit.t) * 4);
        matrix.compose(place, turn.setFromAxisAngle(axis, bit.spin * bit.t).premultiply(facing), scale.setScalar(big));
        mesh.setMatrixAt(shown, matrix);
        mesh.setColorAt(shown, paint.set(bit.colour));
        shown += 1;
      }
      mesh.count = shown;
      mesh.visible = shown > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    dispose() {
      parent.remove(mesh);
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
