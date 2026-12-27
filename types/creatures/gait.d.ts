/** @typedef {{ x: number, z: number, turn: number }} Place where it stands and faces (turn 0: +z) */
/**
 * A walk from time `from` to `to`: through `way`, a list of places. A foot's share
 * of ground is also used up by turning, `perRadian` of it for each radian.
 * @typedef {{ from: number, to: number, way: Place[] }} Walk
 */
/** @typedef {{ at: number[], phase: number }} Foot where it rests under the body, as `[x, z]` */
/** A point of the body's own frame, in the world. */
export function outward({ x, z, turn }: {
    x: any;
    z: any;
    turn: any;
}, [px, pz]: [any, any]): any[];
/** A point of the world, in the body's own frame. */
export function inward({ x, z, turn }: {
    x: any;
    z: any;
    turn: any;
}, [wx, wz]: [any, any]): number[];
/**
 * @param {Object} spec
 * @param {number} spec.stride ground covered between two landings of one foot
 * @param {number} spec.duty the share of that time a foot is down, at least 0.5
 * @param {number} spec.lift how high a foot comes
 * @param {number} spec.perRadian ground that a radian of turning uses up
 * @param {Record<string, Foot>} spec.feet each with a `phase` of 0 to `duty`
 * @param {Walk[]} walks in order of time, each from where the one before ended
 */
export function walker({ stride, duty, lift, perRadian, feet }: {
    stride: number;
    duty: number;
    lift: number;
    perRadian: number;
    feet: Record<string, Foot>;
}, walks: Walk[]): (t: number) => Place & {
    going: number;
    gone: number;
    feet: Record<string, number[]>;
};
/**
 * A thin leg of one bone from its hip to its foot: turn and stretch it, so that
 * the hip is at `hip` and the foot is exactly at `foot`. `hip0` and `foot0` are
 * where they were built; the bone hangs on something whose pivot is `under`.
 */
export function reach(bone: any, hip0: any, foot0: any, hip: any, foot: any, under?: number[]): void;
/**
 * where it stands and faces (turn 0: +z)
 */
export type Place = {
    x: number;
    z: number;
    turn: number;
};
/**
 * A walk from time `from` to `to`: through `way`, a list of places. A foot's share
 * of ground is also used up by turning, `perRadian` of it for each radian.
 */
export type Walk = {
    from: number;
    to: number;
    way: Place[];
};
/**
 * where it rests under the body, as `[x, z]`
 */
export type Foot = {
    at: number[];
    phase: number;
};
