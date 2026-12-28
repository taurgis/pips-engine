/**
 * @param {object} options
 * @param {([number, number] | [number, number, number])[]} options.clumps where each stands, and how tall
 * @param {number} [options.tall] how tall a clump is that does not say
 * @param {number} [options.seed]
 */
export function reeds({ clumps, tall, seed }: {
    clumps: ([number, number] | [number, number, number])[];
    tall?: number;
    seed?: number;
}): import("./drawing.js").LifeThing;
