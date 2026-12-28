/** @param {import('three').BufferGeometry} shape */
export function solid(shape: any): {
    min: any;
    max: any;
    /** The smallest half of the box round it. */
    small: number;
    /** @param {number} x @param {number} y @param {number} z */
    distance(x: number, y: number, z: number): number;
    /** The colour of the shape nearest the point. @param {number[]} at */
    colour(at: number[]): number[];
};
