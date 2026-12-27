/** @typedef {[number, number, number]} Point */
/**
 * @typedef {Object} BurstHow
 * @property {number} [count] pieces at each place
 * @property {number} [size] of a piece, in the world
 * @property {number} [speed] how fast they leave, in the world a second
 * @property {number} [late] seconds between one place and the next
 * @property {number} [long] seconds a piece lives
 * @property {import('three').ColorRepresentation[]} [tint] a colour for each place, in place of the burst's own
 */
/**
 * @param {Object} options
 * @param {import('three').Object3D} options.parent what the pieces hang in; its place in the world is the origin
 * @param {import('three').Camera} options.camera whom they face
 * @param {keyof typeof BURST_SHAPES | import('three').Shape} [options.shape]
 * @param {import('three').ColorRepresentation[]} options.colours
 * @param {number} [options.pull] how hard they fall
 * @param {number} [options.most] pieces at once; the oldest go first
 */
export function createBurst({ parent, camera, shape, colours, pull, most }: {
    parent: any;
    camera: any;
    shape?: keyof typeof BURST_SHAPES | any;
    colours: any[];
    pull?: number;
    most?: number;
}): {
    mesh: any;
    readonly active: boolean;
    /** @param {Point[]} points in the world, the first first @param {BurstHow} [how] */
    burst(points: Point[], { count, size, speed, late, long, tint }?: BurstHow): void;
    clear(): void;
    /** @param {number} dt seconds */
    update(dt: number): void;
    dispose(): void;
};
export namespace BURST_SHAPES {
    function star(): any;
    function leaf(): any;
    function drop(): any;
}
export type Point = [number, number, number];
export type BurstHow = {
    /**
     * pieces at each place
     */
    count?: number;
    /**
     * of a piece, in the world
     */
    size?: number;
    /**
     * how fast they leave, in the world a second
     */
    speed?: number;
    /**
     * seconds between one place and the next
     */
    late?: number;
    /**
     * seconds a piece lives
     */
    long?: number;
    /**
     * a colour for each place, in place of the burst's own
     */
    tint?: any[];
};
