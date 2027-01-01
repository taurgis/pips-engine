/**
 * @param {Object} [options]
 * @param {number} [options.count]
 * @param {number[][]} [options.box] `[[left, right], [low, high], [back, front]]` in the mesh's own units
 * @param {number} [options.size] half a dot, in the same units; some are a few times larger and fainter
 * @param {string} [options.colour]
 * @param {number} [options.alpha] of the brightest
 * @param {boolean} [options.add] light on the dark, as sparks at night; else dust over what is behind
 * @param {number} [options.blink] how much they come and go, 0 to 1
 * @param {number} [options.drift] how far they wander
 * @param {number} [options.seed]
 * @param {number} [options.order] render order
 */
export function createMotes({ count, box, size, colour, alpha, add, blink, drift, seed, order, }?: {
    count?: number;
    box?: number[][];
    size?: number;
    colour?: string;
    alpha?: number;
    add?: boolean;
    blink?: number;
    drift?: number;
    seed?: number;
    order?: number;
}): {
    mesh: any;
    /** @param {number} time seconds @param {{ calm?: boolean }} [options] */
    update(time: number, { calm }?: {
        calm?: boolean;
    }): void;
    dispose(): void;
};
