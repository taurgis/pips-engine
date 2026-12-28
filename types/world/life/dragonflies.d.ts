/**
 * @param {object} options
 * @param {[number, number][]} options.spots where they may sit: at least twice as many as there are dragonflies
 * @param {number[]} [options.kinds] one for each: 0 blue, 1 red
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function dragonflies({ spots, kinds, size, seed }: {
    spots: [number, number][];
    kinds?: number[];
    size?: number;
    seed?: number;
}): {
    object: any;
    update(t: any, calm?: boolean): boolean;
    dispose: () => void;
};
