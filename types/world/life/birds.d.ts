/** How a bird is, `u` seconds into its turn `n`. */
export function birdPose(kind: any, n: any, u: any, facing: any): {
    wing: number;
    tail: number;
    bob: number;
    step: [number, number];
    lift: number;
    shift: number;
};
/**
 * @param {object} options
 * @param {{ at: [number, number], kind: keyof typeof import('./bird.js').BIRDS, facing: 1|-1 }[]} options.perches
 * @param {number} [options.size]
 */
export function birds({ perches, size }: {
    perches: {
        at: [number, number];
        kind: keyof typeof import("./bird.js").BIRDS;
        facing: 1 | -1;
    }[];
    size?: number;
}): {
    object: any;
    update(t: any, calm?: boolean): boolean;
    dispose: () => void;
};
