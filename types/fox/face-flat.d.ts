/**
 * Where a point of his shape lies on his head, and where the face moves it: an eye that is shut is gone into one point
 * inside his head, and one under a lid ends at its edge.
 * @param {ArrayLike<number>} at its place at rest (the geometry's `position`)
 * @param {boolean} eye whether it hangs on one of `EYE_BONES`
 * @param {Uniform} uLid
 * @returns {{ at: number[], face: number[] }} `at`: its place at rest now, before the bones; `face`: for `paintFace`
 */
export function faceVertex(at: ArrayLike<number>, eye: boolean, uLid: Uniform): {
    at: number[];
    face: number[];
};
/**
 * The colour of one point of his skin that wears the face (the second group of his geometry). Colours are linear.
 * @param {readonly number[]} p `face` of `faceVertex`, at this point
 * @param {readonly number[]} base the colour of his shape there
 * @param {boolean} eye
 * @param {Uniform} uLid
 * @param {Uniform} uMouth
 * @param {number} [width] how wide an edge is, in the numbers of the head: the size of a sample
 * @returns {readonly number[]}
 */
export function paintFace(p: readonly number[], base: readonly number[], eye: boolean, uLid: Uniform, uMouth: Uniform, width?: number): readonly number[];
/** The bones whose points are his eyes. */
export const EYE_BONES: readonly string[];
/**
 * as in `createFacePaint`
 */
export type Uniform = {
    x: number;
    y: number;
    z: number;
    w: number;
};
