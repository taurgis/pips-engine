/** @param {Skin} skin @returns {Packed} */
export function pack({ position, normal, color, joints, weights, index, }: Skin): Packed;
/** @param {Packed} packed @returns {Skin} */
export function unpack({ p, n, c, j, w, i, }: Packed): Skin;
/**
 * @file The numbers of a skin as short text, and back: a position in steps of a
 * ten-thousandth, the way the surface faces there as three bytes, a colour as
 * the root of each of its three (so that the dark ones keep their steps), up to
 * four joints and weights for each corner.
 */
export const STEP: number;
export type Packed = {
    p: string;
    n: string;
    c: string;
    j: string;
    w: string;
    i: string;
};
/**
 * `joints` are numbers in the list of names that comes with the skin.
 */
export type Skin = {
    position: Float32Array;
    normal: Float32Array;
    color: Float32Array;
    joints: Uint8Array;
    weights: Float32Array;
    index: Uint16Array;
};
