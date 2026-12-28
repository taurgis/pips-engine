/**
 * @param {import('./swim-rig.js').Kind} kind `turtle` or `jellyfish`
 * @param {object} options
 * @param {[number, number]} options.from where it comes in, best out of sight
 * @param {[number, number]} options.to where it is gone again, best out of sight
 * @param {number} [options.length] how long or high it is drawn
 * @param {number} [options.speed] units a second
 * @param {number} [options.quiet] seconds before it comes again
 * @param {import('../../look/types.js').QualityPreset} [options.preset]
 * @param {string | null} [options.colour] of the water it is seen through
 * @param {number} [options.tint] how much of that colour it takes
 * @param {number} [options.opacity]
 */
export function swimmer(kind: import("./swim-rig.js").Kind, { from, to, length, speed, quiet, preset, colour, tint, opacity, }: {
    from: [number, number];
    to: [number, number];
    length?: number;
    speed?: number;
    quiet?: number;
    preset?: import("../../look/types.js").QualityPreset;
    colour?: string | null;
    tint?: number;
    opacity?: number;
}): {
    object: any;
    /** @param {number} t @param {boolean} [calm] */
    update(t: number, calm?: boolean): boolean;
    dispose(): void;
};
