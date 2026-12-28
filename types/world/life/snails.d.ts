/** Where the snail is and how, `u` seconds into its round: there, and after half a round back. */
export function snailPose(u: any): {
    x: number;
    facing: number;
    stalks: number;
    lift: number;
    wave: number;
};
/**
 * @param {object} options
 * @param {[number, number]} [options.at] where it starts, on the ground; it creeps to the right of here
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function snail({ at, size, seed }?: {
    at?: [number, number];
    size?: number;
    seed?: number;
}): {
    object: any;
    update(t: any, calm?: boolean): boolean;
    dispose: () => void;
};
