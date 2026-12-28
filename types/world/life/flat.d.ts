/** The corners of an ellipse, `turn` radians from upright. @returns {Point[]} */
export function oval(cx: any, cy: any, rx: any, ry: any, n: any, turn?: number): Point[];
/** A polygon of `n` corners with a dark line round it. */
export function outlined(marks: any, n: any, colour: any, edge?: string): {
    edge: any;
    fill: any;
};
/** Writes the corners of a piece, at depth z. @param {Point[]} points */
export function put(array: any, piece: any, points: Point[], z: any): void;
/** Writes a polygon with its line just behind it. */
export function putOutlined(array: any, shape: any, points: any, z: any): void;
/** A line of `segments` pieces. */
export function line(marks: any, segments: any, colour: any): any[];
/**
 * Writes a line through `points` (one more than it has segments), `widths` wide
 * at each of them.
 * @param {Point[]} points @param {number[]} widths
 */
export function putLine(array: any, pieces: any, points: Point[], widths: number[], z: any): void;
export const INK: "#3b2a2f";
export function flat(marks: any, n: any, colour: any): any;
export { write };
export function ease(k: any): number;
export function toward(value: any, goal: any, step: any): number;
export type Point = [number, number];
import { write } from './sheet.js';
