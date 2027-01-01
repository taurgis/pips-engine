/**
 * @param {Object} options
 * @param {number[][]} options.list one shaft each: `[x, width, lean, strength]`, in the mesh's own units.
 *   It starts `width` wide at `top` and ends `lean` to the side at `low`.
 * @param {number} [options.top]
 * @param {number} [options.low]
 * @param {number} [options.z]
 * @param {number} [options.spread] how many times wider a shaft is at its foot
 * @param {string} [options.colour]
 * @param {number} [options.alpha] of the strongest
 * @param {number} [options.across] steps from side to side
 * @param {number} [options.down] steps from top to foot
 * @param {boolean} [options.depthTest] false where what is behind is a picture without depth
 * @param {number} [options.order] render order
 */
export function createShafts({ list, top, low, z, spread, colour, alpha, across, down, depthTest, order, }: {
    list: number[][];
    top?: number;
    low?: number;
    z?: number;
    spread?: number;
    colour?: string;
    alpha?: number;
    across?: number;
    down?: number;
    depthTest?: boolean;
    order?: number;
}): {
    mesh: any;
    dispose(): void;
};
