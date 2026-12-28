/**
 * @param {object} options
 * @param {[number, number][]} options.spots where each line starts: keep them off the board
 * @param {number} [options.long] how long a line is, about
 * @param {string} [options.colour]
 * @param {number} [options.opacity]
 * @param {number} [options.seed]
 */
export function glints({ spots, long, colour, opacity, seed }: {
    spots: [number, number][];
    long?: number;
    colour?: string;
    opacity?: number;
    seed?: number;
}): import("./drawing.js").LifeThing;
