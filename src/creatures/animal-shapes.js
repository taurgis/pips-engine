/**
 * @file The shapes of each kind of animal, made once for the whole visit and,
 * when a level loads, a piece at a time (animals.js).
 */

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { merge } from '../look/geo.js';
import { toJoint } from './animal-parts.js';

/** @typedef {import('./animals.js').Kind} Kind */
/** @typedef {'high'|'balanced'|'saver'} Preset */

/** One animal of each kind at each quality, made once for the whole visit. @type {Map<string, any>} */
const shapes = new Map();

/** The shapes in two lots with about as many corners each, in their order. */
function halves(/** @type {import('three').BufferGeometry[]} */ list) {
  const corners = (/** @type {import('three').BufferGeometry} */ shape) => shape.attributes.position.count;
  const all = list.reduce((sum, shape) => sum + corners(shape), 0);
  let [n, sum] = [0, 0];
  while (n < list.length - 1 && sum < all / 2) sum += corners(list[n++]);
  return [list.slice(0, n), list.slice(n)];
}

/**
 * Both shapes of a kind: everything, and what gets an ink line. Their vertices
 * name the joints of one animal. Made a piece at a time (each list of its parts,
 * the one shape in two halves, the other), so that no step of loading a level is
 * long.
 * @param {Kind} kind @param {Preset} preset
 */
function* making(kind, preset) {
  const names = kind.joints.map(([name]) => name);
  const own = ({ joint, shape, line }) => {
    const index = names.indexOf(joint);
    if (index < 0) throw new Error(`${kind.name} has no joint ${joint}`);
    const whole = shape.index ? shape : shape.setIndex([...Array(shape.attributes.position.count).keys()]);
    // A skin of one piece names its joints itself (skin.js).
    return { shape: shape.userData.follows ? whole : toJoint(whole, index), line };
  };
  const made = kind.parts(preset);
  const list = [];
  for (const some of Array.isArray(made) ? [made] : made) {
    list.push(...some.map(own));
    yield;
  }
  const lined = list.filter((each) => each.line).map((each) => each.shape.clone());
  const [some, rest] = halves(list.map((each) => each.shape));
  const first = merge(some);
  yield;
  const second = merge(rest);
  // Their ink lines are worked out already: joining the two halves is quick.
  const solid = mergeGeometries([first, second]);
  first.dispose();
  second.dispose();
  yield;
  shapes.set(`${preset} ${kind.name}`, { solid, line: merge(lined) });
}

/** What is half made. @type {Map<string, Generator>} */
const begun = new Map();

/** The next piece of a kind's shapes, if they are not there yet. */
export function further(/** @type {Kind} */ kind, /** @type {Preset} */ preset) {
  const key = `${preset} ${kind.name}`;
  if (shapes.has(key)) return;
  const work = begun.get(key) ?? making(kind, preset);
  begun.set(key, work);
  work.next();
  if (shapes.has(key)) begun.delete(key);
}

/** @param {Kind} kind @param {Preset} preset */
export function shapesOf(kind, preset) {
  const key = `${preset} ${kind.name}`;
  while (!shapes.has(key)) further(kind, preset);
  return shapes.get(key);
}

/** Steps a kind: up to three lists of parts and one for what it wears, two halves of one shape, and the
 *  other. One that is not needed does nothing. */
export const PIECES = 7;
