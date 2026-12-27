/**
 * An ellipsoid from front (+z) to back with crisp bands across it.
 * `bands` are `[upto, colour]`, `upto` the share of the way from the front.
 * @param {{ c: number[], r: number[], sides: number, rows: number, bands: [number, string][] }} spec
 */
export function banded({ c, r, sides, rows, bands }: {
    c: number[];
    r: number[];
    sides: number;
    rows: number;
    bands: [number, string][];
}): any[];
/**
 * A friendly eye that looks along `look`: white with a dark middle, or all dark,
 * with a spot of light. Goes into `details`.
 * @param {{ at: number[], r: number, look?: number[], white?: string | null, dark?: string }} eye
 */
export function eye({ at, r, look, white, dark }: {
    at: number[];
    r: number;
    look?: number[];
    white?: string | null;
    dark?: string;
}, detail: any): any[];
/**
 * A thin limb through points, thick at its start and thinner at its end.
 * @param {number[][]} path @param {number} thick @param {string} colour
 */
export function limb(path: number[][], thick: number, colour: string, detail: any, end?: number): any;
