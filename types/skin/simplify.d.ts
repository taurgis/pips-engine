/**
 * @param {{ points: number[][], faces: number[][], colours: number[][], weights: Map<number, number>[] }} mesh
 * @param {number} most triangles to keep
 * @param {number} [hues] how much a change of colour counts
 * @param {(corners: number[][]) => boolean} [keeps] whether a triangle may be made
 */
export function simplify({ points, faces, colours, weights }: {
    points: number[][];
    faces: number[][];
    colours: number[][];
    weights: Map<number, number>[];
}, most: number, hues?: number, keeps?: (corners: number[][]) => boolean): {
    points: any[];
    faces: any[];
    weights: any[];
};
