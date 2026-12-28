/**
 * @param {object} options
 * @param {[number, number]} options.from the left end of the strip they let go from
 * @param {[number, number]} options.to the right end
 * @param {number} options.drop how far they fall
 * @param {number} [options.count]
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function leaves({ from, to, drop, count, size, seed }: {
    from: [number, number];
    to: [number, number];
    drop: number;
    count?: number;
    size?: number;
    seed?: number;
}): {
    object: any;
    update(t: any, calm?: boolean): boolean;
    dispose: () => void;
};
