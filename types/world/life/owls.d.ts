/** What the owl does `u` seconds into its turn `n`. */
export function owlPose(seed: any, n: any, u: any): {
    turn: number;
    shut: number;
    bob: number;
};
/**
 * @param {object} options
 * @param {[number, number]} [options.at] where its feet are
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function owl({ at, size, seed }?: {
    at?: [number, number];
    size?: number;
    seed?: number;
}): {
    object: any;
    update(t: any, calm?: boolean): boolean;
    dispose: () => void;
};
