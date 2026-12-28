/**
 * @param {object} options
 * @param {[number, number][]} options.bunches where each bunch is tied
 * @param {number} [options.size]
 * @param {number} [options.seed] also says which colours a bunch has
 */
export function balloons({ bunches, size, seed }: {
    bunches: [number, number][];
    size?: number;
    seed?: number;
}): import("./drawing.js").LifeThing;
