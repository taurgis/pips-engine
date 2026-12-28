/** A cone between a ball of r1 at a and one of r2 at b. */
export function cone(a: any, b: any, r1: any, r2: any): (x: any, y: any, z: any) => number;
/** An egg at c with radii r, tipped nose up by `pitch` (nearly its distance). */
export function egg(c: any, r: any, pitch?: number): (x: any, y: any, z: any) => number;
/** The union of two distances, rounded over `k`. */
export function smin(a: any, b: any, k: any): number;
/** The surface where the field is 0 (surface nets). @returns {{ points: number[][], faces: number[][] }} */
export function surface(field: any, lo: any, hi: any, cell: any): {
    points: number[][];
    faces: number[][];
};
/** Each point moved onto the true surface. */
export function onto(field: any, points: any, e: any): void;
export function join(parts: {
    f: (x: number, y: number, z: number) => number;
    k: number;
}[]): (x: any, y: any, z: any) => number;
export function slope(field: any, [x, y, z]: [any, any, any], e: any): number[];
