/**
 * A new shade; place it just above the ground and give it the size of the foot
 * with `scale.set(rx, 1, rz)`. Its shape and paint are shared with the others.
 *
 * @param {Object} [options]
 * @param {number[]} [options.lean] [x, z]: the sun of a board stands front left, so right and back
 * @param {number} [options.dark] 0 to 1, how much of the red goes where it is darkest
 * @param {boolean} [options.depthTest] false where the ground is a picture without depth
 * @param {number} [options.around] how many sides: fewer where a game counts its triangles
 */
export function contactShade({ lean, dark, depthTest, around }?: {
    lean?: number[];
    dark?: number;
    depthTest?: boolean;
    around?: number;
}): any;
