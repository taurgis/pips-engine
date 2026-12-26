/**
 * `k` of the way from one sheet to another. His tail goes down behind him before it comes round his
 * side, and back behind him before it goes up: straight across, it would lie over his flank.
 * @param {Sheet} a @param {Sheet} b @param {number} k @returns {Sheet}
 */
export function mix(a: Sheet, b: Sheet, k: number): Sheet;
/** Set the spine: [y, z] for pelvis, middle, chest, neck and head, and `ahead` of that all but the head. */
export function spine(s: Sheet, list: number[][], ahead?: number): void;
/** One paw: its place, how far the wrist or hock is folded back, and how the paw is tipped. */
export function paw(s: Sheet, name: string, x: number, y: number, z: number, fold?: number, tip?: number): void;
/** Both paws of a pair, mirrored. */
export function pair(s: Sheet, end: "f" | "h", x: number, y: number, z: number, fold?: number, tip?: number): void;
/** The tail: six points from its root, given from the pelvis joint, and how long each piece is: on its
 *  way from one place to another it swings round and never shrinks (solve.js). */
export function tail(s: Sheet, points: readonly (readonly number[])[]): void;
/** A sheet at `k` on a smooth way through sheets that each have their moment: he passes through
 *  them without ever standing still in one. @param {[number, Sheet][]} frames */
export function along(frames: [number, Sheet][], k: number): Sheet;
/**
 * @file The tools every pose is made with: setting the parts of a **sheet** (poses.js),
 * turning one into another, and going through several without stopping. No Three.js.
 */
/** @typedef {Record<string, number>} Sheet */
export const PAWS: readonly string[];
export const SPINE: readonly string[];
export function clamp(v: number, a?: number, b?: number): number;
export function lerp(a: number, b: number, k: number): number;
export type Sheet = Record<string, number>;
