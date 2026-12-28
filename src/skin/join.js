/**
 * @file Which shapes of an animal run into its one skin, and a mark of what they
 * were. The tool that makes a skin (make.js) and the game that draws it
 * (creatures/skin.js) both ask here, so that they never disagree.
 */

/** Joints whose shapes stay as they are: what a face and ears are, and what is put away. */
const AS_IS = /^(eyes|nose|earL|earR|ball|lids|wide|shut)$/;
/** A shape whose smallest half is under this stays itself: a claw or a toe would melt away. */
const SMALL = 0.019;
/** A shape on a head whose largest half is under this stays itself: an ear would melt into it. */
const ON_HEAD = 0.07;

/** Half of each side of the box round a shape. @param {import('three').BufferGeometry} shape */
export function halves(shape) {
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  return [(max.x - min.x) / 2, (max.y - min.y) / 2, (max.z - min.z) / 2];
}

/**
 * Whether a part is of the skin. Spines and shapes made another way than as a
 * blob or a cylinder are not, and a patch without an ink line (a cheek, the
 * inside of an ear) lies on it.
 * @param {{ joint: string, shape: any, line: boolean }} part
 * @param {RegExp} [apart] joints of this kind that must not run into the rest
 */
export function joins({ joint, shape, line }, apart) {
  const made = shape.userData.made;
  if (!made || AS_IS.test(joint) || apart?.test(joint)) return false;
  if (made.of !== 'blob' && made.of !== 'cyl') return false;
  if (!line && !/rump|leg/.test(joint)) return false;
  const half = halves(shape);
  return Math.min(...half) >= SMALL && !(joint === 'head' && Math.max(...half) < ON_HEAD);
}

/**
 * A mark of the shapes a skin was made from: it changes when one of them does.
 * @param {{ joint: string, shape: any }[]} parts those that join, at the quality "high"
 */
export function skinStamp(parts) {
  let hash = 0x811c9dc5;
  const take = (/** @type {number} */ n) => { hash = Math.imul(hash ^ n, 0x01000193) >>> 0; };
  for (const { joint, shape } of parts) {
    for (const letter of joint) take(letter.charCodeAt(0));
    const at = shape.attributes.position.array;
    const colour = shape.attributes.color.array;
    for (let i = 0; i < at.length; i += 1) take(Math.round(at[i] * 500) | 0);
    for (let i = 0; i < colour.length; i += 1) take(Math.round(colour[i] * 100) | 0);
  }
  return hash.toString(16).padStart(8, '0');
}
