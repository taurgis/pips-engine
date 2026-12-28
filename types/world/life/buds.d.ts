/**
 * @param {object} options
 * @param {[number, number][]} options.spots the foot of each flower's head
 * @param {number} [options.size]
 * @returns {import('./drawing.js').LifeThing & { tap(i: number, t: number): void }}
 */
export function buds({ spots, size }: {
    spots: [number, number][];
    size?: number;
}): import("./drawing.js").LifeThing & {
    tap(i: number, t: number): void;
};
