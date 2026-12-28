/**
 * @param {object} options
 * @param {[number, number][]} options.spots where they may sit: at least twice as many as there are butterflies
 * @param {number[]} [options.kinds] one for each butterfly: 0 brimstone, 1 peacock, 2 white
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function butterflies({ spots, kinds, size, seed }: {
    spots: [number, number][];
    kinds?: number[];
    size?: number;
    seed?: number;
}): {
    object: any;
    update(t: any, calm?: boolean): boolean;
    dispose: () => void;
};
