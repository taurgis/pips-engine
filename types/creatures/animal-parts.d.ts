/**
 * A blob painted softly, darker below. `masks` paint patches on it, such as a
 * pale belly: `{ color, w(x, y, z) }` blends where `w` says so.
 */
export function soft3(c: any, r: any, seg: any, colour: any, masks: any, rot?: any): any;
/**
 * Two dark eyes with a glint. `at` is the right one, mirrored for the left. They
 * blink together, on the joint `eyes`.
 * @param {Triple} at @param {Triple} r @param {number[]} seg @param {number[]|null} glint
 * @returns {Part[]}
 */
export function eyes([x, y, z]: Triple, r: Triple, seg: number[], glint: number[] | null): Part[];
/**
 * One spine: an open cone that starts inside the body at `at` and points along `dir`.
 * @param {Triple} at @param {Triple} dir unit length @param {number} long @param {number} wide
 */
export function spine(at: Triple, dir: Triple, long: number, wide: number, sides: any, colour: any): any;
/** Points spread evenly over a ball, each as a unit vector: where spines grow. */
export function around(count: any, from?: number, to?: number): Triple[];
/**
 * A leg, a soft blob from the hip down to the ankle, built straight down so that
 * the joint can turn and stretch it (quad.js). `taper`: that much thicker at the
 * hip and thinner at the ankle, so that a leg that is swung out reads as a leg.
 * @param {string} joint @param {Triple} hip @param {number} long @param {number} wide
 */
export function limb(joint: string, hip: Triple, long: number, wide: number, seg: any, colour: any, taper?: number): Part;
/** A copy of a shape whose vertices follow one joint. */
export function toJoint(shape: any, joint: any): any;
/** @typedef {[number, number, number]} Triple */
/** A piece of an animal: a shape, the joint it moves with, and whether it gets an ink line.
 *  @typedef {{ joint: string, shape: any, line: boolean }} Part */
/** The dark of their eyes and noses. */
export const INK: "#26353f";
export function part(joint: any, shape: any, line?: boolean): Part;
export function flat(c: any, r: any, seg: any, colour: any, rot?: any): any;
export type Triple = [number, number, number];
/**
 * A piece of an animal: a shape, the joint it moves with, and whether it gets an ink line.
 */
export type Part = {
    joint: string;
    shape: any;
    line: boolean;
};
