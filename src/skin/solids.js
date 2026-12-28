/**
 * @file A shape of an animal as a distance: how far a point is outside it (under
 * 0: inside), and the colour of the shape nearest that point. A blob that is
 * still an egg is worked out exactly; anything else from its triangles, as
 * bulging outwards everywhere when it does, by a ray when it has a dent.
 */

import {
  Euler, Matrix4, Ray, Triangle, Vector3,
} from 'three';
import { halves } from './join.js';

/** Further than this from the box round a shape, the box stands for it. */
const NEAR = 0.07;
/** A corner this far out beyond a face makes a shape dented. */
const DENT = 0.003;
/** A direction that runs along no edge of a shape made square to the axes. */
const ASKEW = new Vector3(0.5718, 0.7032, 0.4229).normalize();

/** The triangles of a shape, with the plane of each. @param {import('three').BufferGeometry} shape */
function faces(shape) {
  const at = shape.attributes.position;
  const colour = shape.attributes.color;
  const index = shape.index ? shape.index.array : [...Array(at.count).keys()];
  const centre = new Vector3();
  for (let i = 0; i < at.count; i += 1) centre.add(new Vector3().fromBufferAttribute(at, i));
  centre.divideScalar(at.count);
  const list = [];
  for (let f = 0; f < index.length; f += 3) {
    const corners = [index[f], index[f + 1], index[f + 2]];
    const triangle = new Triangle(...corners.map((i) => new Vector3().fromBufferAttribute(at, i)));
    if (triangle.getArea() < 1e-9) continue;
    const normal = triangle.getNormal(new Vector3());
    if (normal.dot(new Vector3().subVectors(triangle.a, centre)) < 0) normal.negate();
    const colours = corners.map((i) => [colour.getX(i), colour.getY(i), colour.getZ(i)]);
    list.push({ triangle, normal, d: normal.dot(triangle.a), colours });
  }
  return list;
}

/** The distance to an egg at `c` with radii `r`, turned by `rot`. */
function egg(c, r, rot) {
  const back = new Matrix4().makeRotationFromEuler(new Euler(...(rot ?? [0, 0, 0]))).invert().elements;
  return (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => {
    const [dx, dy, dz] = [x - c[0], y - c[1], z - c[2]];
    const px = back[0] * dx + back[4] * dy + back[8] * dz;
    const py = back[1] * dx + back[5] * dy + back[9] * dz;
    const pz = back[2] * dx + back[6] * dy + back[10] * dz;
    const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
    const k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
    return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  };
}

/** The answer of as many equations as unknowns, the last number of a row its right side. */
function solved(/** @type {number[][]} */ rows) {
  const n = rows.length;
  for (let col = 0; col < n; col += 1) {
    let top = col;
    for (let row = col + 1; row < n; row += 1) if (Math.abs(rows[row][col]) > Math.abs(rows[top][col])) top = row;
    [rows[col], rows[top]] = [rows[top], rows[col]];
    if (Math.abs(rows[col][col]) < 1e-18) return null;
    for (let row = 0; row < n; row += 1) {
      if (row === col) continue;
      const by = rows[row][col] / rows[col][col];
      for (let i = col; i <= n; i += 1) rows[row][i] -= by * rows[col][i];
    }
  }
  return rows.map((row, i) => row[n] / row[i]);
}

/**
 * The egg a shape still is, if it is one: a game may have moved or stretched the
 * blob since it was made (a little one of a family), so its middle and radii are
 * read from its corners, not from what it says.
 * @param {import('three').BufferGeometry} shape
 */
function eggOf(shape) {
  const { of, rot, shape: bent } = shape.userData.made;
  if (of !== 'blob' || bent) return null;
  const turn = new Matrix4().makeRotationFromEuler(new Euler(...(rot ?? [0, 0, 0])));
  const back = turn.clone().invert();
  const at = shape.attributes.position;
  const corners = Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i).applyMatrix4(back));
  const middle = corners.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(corners.length);
  // a x² + b y² + c z² + d x + e y + f z = 1, about the mean of the corners, by least squares.
  const rows = Array.from({ length: 6 }, () => new Array(7).fill(0));
  for (const p of corners) {
    const [x, y, z] = [p.x - middle.x, p.y - middle.y, p.z - middle.z];
    const row = [x * x, y * y, z * z, x, y, z, 1];
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 7; j += 1) rows[i][j] += row[i] * row[j];
  }
  const found = solved(rows);
  if (!found || found.slice(0, 3).some((v) => v <= 0)) return null;
  const [a, b, c, d, e, f] = found;
  const off = new Vector3(-d / (2 * a), -e / (2 * b), -f / (2 * c));
  const size = 1 + a * off.x * off.x + b * off.y * off.y + c * off.z * off.z;
  const r = [Math.sqrt(size / a), Math.sqrt(size / b), Math.sqrt(size / c)];
  const centre = off.add(middle);
  const near = egg([0, 0, 0], r, undefined);
  if (corners.some((p) => Math.abs(near(p.x - centre.x, p.y - centre.y, p.z - centre.z)) > 0.004)) return null;
  return egg(centre.applyMatrix4(turn).toArray(), r, rot);
}

/** Whether no corner stands further out than a face, so that the faces alone say what is inside. */
function bulges(/** @type {import('three').BufferGeometry} */ shape, /** @type {ReturnType<typeof faces>} */ list) {
  const at = shape.attributes.position;
  const corner = new Vector3();
  for (let i = 0; i < at.count; i += 1) {
    corner.fromBufferAttribute(at, i);
    if (list.some(({ normal, d }) => normal.dot(corner) - d > DENT)) return false;
  }
  return true;
}

/** Whether a point is inside a closed shape: a ray from it leaves through its faces an odd number of times. */
function within(/** @type {ReturnType<typeof faces>} */ list, /** @type {Vector3} */ point) {
  const ray = new Ray(point, ASKEW);
  const hit = new Vector3();
  let times = 0;
  for (const { triangle: { a, b, c } } of list) if (ray.intersectTriangle(a, b, c, false, hit)) times += 1;
  return times % 2 === 1;
}

/** @param {import('three').BufferGeometry} shape */
export function solid(shape) {
  const list = faces(shape);
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  const exact = eggOf(shape);
  // A warped or dented shape is asked by a ray instead.
  const convex = exact !== null || bulges(shape, list);
  const point = new Vector3();
  const spot = new Vector3();
  /** The nearest triangle of those the point is in front of, or of all. */
  function nearest(/** @type {boolean} */ all) {
    let best = Infinity;
    let face = list[0];
    for (const each of list) {
      if (!all && each.normal.dot(point) - each.d <= 0) continue;
      const far = each.triangle.closestPointToPoint(point, spot).distanceToSquared(point);
      if (far < best) [best, face] = [far, each];
    }
    return { far: Math.sqrt(best), face };
  }
  return {
    min,
    max,
    /** The smallest half of the box round it. */
    small: Math.min(...halves(shape)),
    /** @param {number} x @param {number} y @param {number} z */
    distance(x, y, z) {
      const out = Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.y - y, 0, y - max.y), Math.max(min.z - z, 0, z - max.z));
      if (out > NEAR) return out;
      if (exact) return exact(x, y, z);
      point.set(x, y, z);
      if (!convex) return within(list, point) ? -nearest(true).far : nearest(true).far;
      let inside = -Infinity;
      for (const { normal, d } of list) inside = Math.max(inside, normal.dot(point) - d);
      return inside <= 0 ? inside : nearest(false).far;
    },
    /** The colour of the shape nearest the point. @param {number[]} at */
    colour(at) {
      point.fromArray(at);
      const { face } = nearest(true);
      const on = face.triangle.closestPointToPoint(point, spot);
      const share = face.triangle.getBarycoord(on, new Vector3()) ?? new Vector3(1, 0, 0);
      return [0, 1, 2].map((n) => face.colours[0][n] * share.x + face.colours[1][n] * share.y + face.colours[2][n] * share.z);
    },
  };
}
