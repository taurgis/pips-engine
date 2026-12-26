/** Standing, at rest, as the mesh is made. @returns {Record<string, any>} */
export function restJoints(): Record<string, any>;
/**
 * @file Pip's body as numbers: the joints of a fox that stands, and the soft
 * shapes that lie round them. The mesh is made from these (tools/pip-fox).
 * Model units: the floor at 0, x to his left, y up, z ahead. No Three.js here.
 */
/** @typedef {[number, number, number]} V */
/** His middle: halfway between the tip of his nose and his rump. Joints are moved back by it. */
export const ORIGIN: 0.095;
/** His head is the head of the figure that all Pip games share, about this point and this much smaller. */
export const HEAD_CENTRE: readonly number[];
export const HEAD_SCALE: 0.85;
/** A leg's joints from a paw: the wrist above and behind a front paw, the hock above a hind paw. */
export const WRIST: readonly number[];
export const HOCK: readonly number[];
export const TOE: readonly number[];
/** Where the shoulder sits from the chest joint, and the hip from the pelvis joint (x to his side). */
export const SHOULDER: readonly number[];
export const HIP: readonly number[];
/** Upper and lower length of a front and of a hind leg. */
export const FRONT: readonly number[];
export const HIND: readonly number[];
export const SIDES: readonly [readonly ["L", 1], readonly ["R", -1]];
/** Each bone as the two joints it lies between; a number is a joint of the tail. */
export const BONES: readonly [string, string | number, string | number][];
export function joint(J: Record<string, any>, key: string | number): V;
/** How thick the tail is at each of its joints: thickest past the middle, ending in a soft point. */
export const TAIL_R: readonly number[];
export type V = [number, number, number];
