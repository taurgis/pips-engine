/**
 * @file His face without a shader, for a tool that draws him from his shapes, such as a game that bakes him into
 * pictures: what `face-paint.js` does in the material, in the same sums, one point at a time. The drawing test holds
 * the two against each other, so a change to one is a change to both.
 */
import { HEAD_CENTRE, HEAD_SCALE, restJoints } from './rig.js';
import { SIZE } from './shape.js';

const HOME = restJoints().head.map((v) => v * SIZE);
const UNIT = HEAD_SCALE * SIZE;

/** The bones whose points are his eyes. */
export const EYE_BONES = Object.freeze(['lids', 'gaze']);

/** @typedef {{ x: number, y: number, z: number, w: number }} Uniform as in `createFacePaint` */

const INK = [0.0194, 0.0368, 0.0497];
const BROW = [0.539, 0.102, 0.0091];
const LID_RIM = [0.80, 0.19, 0.02];
const BLUSH = [1.0, 0.36, 0.27];
const INSIDE = [0.19, 0.022, 0.025];
const TONGUE = [1.0, 0.27, 0.24];

const clamp = (/** @type {number} */ v, /** @type {number} */ low, /** @type {number} */ high) => Math.min(high, Math.max(low, v));
const lerp = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ k) => a + (b - a) * k;
const smoothstep = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mixed = (/** @type {readonly number[]} */ a, /** @type {readonly number[]} */ b, /** @type {number} */ k) => (
  k <= 0 ? a : [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]
);
const aside = (/** @type {readonly number[]} */ p) => (Math.atan2(Math.abs(p[0]), p[2] - 0.03) - 0.467) * 0.146;

/** @param {number} x outwards from the middle of an eye @param {Uniform} uLid */
function lidEdge(x, uLid) {
  const low = 0.688 - uLid.x * 0.075 - (x + 0.012) * (x + 0.012) * 13.0 - x * 0.45;
  return lerp(0.70, low, Math.min(1, uLid.x * 2.5));
}

/**
 * Where a point of his shape lies on his head, and where the face moves it: an eye that is shut is gone into one point
 * inside his head, and one under a lid ends at its edge.
 * @param {ArrayLike<number>} at its place at rest (the geometry's `position`)
 * @param {boolean} eye whether it hangs on one of `EYE_BONES`
 * @param {Uniform} uLid
 * @returns {{ at: number[], face: number[] }} `at`: its place at rest now, before the bones; `face`: for `paintFace`
 */
export function faceVertex(at, eye, uLid) {
  const place = [at[0], at[1], at[2]];
  const face = place.map((v, k) => (v - HOME[k]) / UNIT + HEAD_CENTRE[k]);
  if (eye && uLid.y + uLid.z > 0.5) return { at: [...HOME], face };
  if (eye && uLid.x > 0) {
    const over = Math.max(0, face[1] - lidEdge(aside(face), uLid));
    face[1] -= over;
    place[1] -= over * UNIT;
  }
  return { at: place, face };
}

/**
 * The colour of one point of his skin that wears the face (the second group of his geometry). Colours are linear.
 * @param {readonly number[]} p `face` of `faceVertex`, at this point
 * @param {readonly number[]} base the colour of his shape there
 * @param {boolean} eye
 * @param {Uniform} uLid
 * @param {Uniform} uMouth
 * @param {number} [width] how wide an edge is, in the numbers of the head: the size of a sample
 * @returns {readonly number[]}
 */
export function paintFace(p, base, eye, uLid, uMouth, width = 0) {
  const soft = (/** @type {number} */ d) => clamp(0.5 - d / Math.max(width, 1e-5), 0, 1);
  const oval = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ rx, /** @type {number} */ ry) => (
    (Math.hypot(x / rx, y / ry) - 1) * Math.min(rx, ry)
  );
  const ax = Math.abs(p[0]);
  const ex = aside(p);
  const ey = p[1] - 0.625;
  if (eye) {
    const edge = lidEdge(ex, uLid);
    if (uLid.x > 0 && p[1] > edge - 0.006) return p[1] > edge - 0.0008 ? LID_RIM : INK;
    return base;
  }
  // his nose and the inside of his mouth are what they are
  if ((base[0] < 0.2 && base[1] < 0.05) || base[2] > 0.97) return base;
  let col = base;
  if (p[2] > 0.06 && p[1] > 0.5) {
    const bl = Math.hypot((ax - 0.128) / 0.036, (p[1] - 0.567) / 0.024);
    col = mixed(col, BLUSH, (1 - smoothstep(0.45, 1.0, bl)) * uMouth.w);
    const shut = uLid.y;
    const joy = uLid.z;
    const rx = 0.0455;
    const ry = 0.056;
    const k = clamp(ex / rx, -1.3, 1.3);
    let top = lerp(ry * 1.05, -ry * 0.30, shut) - lerp(0, 0.016, shut) * (1 - k * k);
    top -= (1 - shut) * uLid.w * 0.020 * (k * 0.7 + 0.45);
    const low = lerp(-ry * 1.25, ry * 0.22, joy) + (0.010 + 0.016 * joy) * (1 - k * k);
    const stroke = 0.0066 * Math.sqrt(Math.max(0, 1 - k * k * 0.82));
    const edge = joy > shut ? low : top;
    const much = Math.max(shut, joy);
    col = mixed(col, INK, soft(Math.max(Math.abs(ey - edge) - stroke, Math.abs(ex) - rx * 1.12)) * much);
    const tilt = uLid.w * 0.55 - 0.12;
    const bx = (Math.atan2(ax, p[2] - 0.03) - 0.545) * 0.146 + 0.002;
    let by = p[1] - 0.717 - uMouth.z * 0.016;
    by += bx * tilt + bx * bx * 7.0;
    col = mixed(col, BROW, soft(oval(bx, by, 0.021, 0.0068)) * 0.9);
  }
  // mouth, on the muzzle: under his nose down, then along both sides and up
  if (p[2] > 0.15) {
    const smile = uMouth.x;
    const back = clamp((0.302 - p[2]) / 0.115, 0, 1.3);
    const line = 0.5455 - 0.006 * Math.sin(Math.min(back, 1) * 3.1416) + smile * 0.022 * back * back;
    const end = p[2] - (0.302 - 0.115 * (0.72 + 0.28 * Math.abs(smile)));
    const open = uMouth.y;
    const drop = open * 0.034 * (1 - Math.min(back / 0.92, 1) ** 2.5);
    const hole = Math.max(p[1] - line, line - drop - p[1], -end);
    col = mixed(col, INSIDE, soft(hole) * (open < 0.03 ? 0 : 1));
    col = mixed(col, TONGUE, soft(Math.max(hole, p[1] - line + drop * 0.55)) * (open < 0.2 ? 0 : 1));
    const w = 0.0034 * (1 - 0.35 * back);
    let along = Math.max(Math.abs(p[1] - line) - w, -end);
    const under = Math.max(ax - 0.0032, p[1] - 0.562, line - p[1]);
    if (p[2] > 0.27) along = Math.min(along, under);
    if (open > 0.03) along = Math.min(along, Math.max(Math.abs(p[1] - line + drop) - w * 0.8, -end));
    col = mixed(col, INK, soft(along));
  }
  return col;
}
