/**
 * @param {object} options
 * @param {[number, number, number]} options.from where it comes in, best out of sight
 * @param {[number, number, number]} options.to where it is gone again, best out of sight
 * @param {number} [options.long] seconds it takes
 * @param {number} [options.quiet] seconds before it comes again
 * @param {number} [options.size]
 * @param {import('../../look/types.js').QualityPreset} [options.preset]
 * @param {import('three').Material} [options.material] takes the colours of the corners
 * @param {import('three').Material | null} [options.ink] its line, or null for none
 */
export function whale({ from, to, long, quiet, size, preset, material, ink }: {
    from: [number, number, number];
    to: [number, number, number];
    long?: number;
    quiet?: number;
    size?: number;
    preset?: import("../../look/types.js").QualityPreset;
    material?: any;
    ink?: any | null;
}): {
    object: any;
    /** @param {number} t @param {boolean} [calm] */
    update(t: number, calm?: boolean): boolean;
    dispose(): void;
};
