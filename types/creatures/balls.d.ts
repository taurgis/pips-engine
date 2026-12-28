/**
 * `head`: with the head. `ear`: with the left ear, the right one is its mirror.
 * `front`, `hind`: around a paw, from its place on the floor, for the left one.
 * `leg`: the radius of a ball half way up a leg. `ball`: its radius curled up.
 * `looks`: what it does by itself while it stands, as numbers added to the shape.
 * @typedef {{ body: Ball[], rump?: Ball[], head: Ball[], tail?: Ball[], ear?: Ball[], front: Ball[], hind: Ball[],
 *   leg: number, ball?: number, looks?: Record<string, number>[] }} Spec
 */
/**
 * @typedef {{ plan: import('./quad-pose.js').Plan, shape(s: Record<string, number>,
 *   pose: import('./quad-pose.js').Pose, m: import('./habits.js').Moment): void }} Posed
 */
/** A turn about z, then x, then y, as three.js does for the order 'YXZ'. */
export function turned([x, y, z]: [any, any, any], ax: any, ay: any, az: any): Triple;
/** A place of the body as it stands, as the whole body's move would put it. */
export function moved([x, y, z]: [any, any, any], s: any): Triple;
/** A place on the floor's frame, moved back by how the whole body moves. */
export function unmoved([x, y, z]: [any, any, any], s: any): Triple;
/**
 * The balls of one set of numbers; with `headOnly` those that a look of the head moves.
 * @param {Posed['plan']} plan @param {Spec} spec @param {Record<string, number>} s
 */
export function ballsFor(plan: Posed["plan"], spec: Spec, s: Record<string, number>, headOnly?: boolean): Ball[];
/**
 * The list without the balls that stick out of a larger one by less than
 * `slack`: fewer of them to measure, in the gap test. What that leaves uncovered
 * is held by the test of the drawn vertices, as everything is.
 * @param {Balls} balls @returns {Balls}
 */
export function thinned(balls: Balls, slack?: number): Balls;
/**
 * The same answers as `make` gives, each one made only once. The list may be the
 * same one as last time: read it, do not change it.
 * @param {BallsOfPose} make
 * @returns {BallsOfPose}
 */
export function kept(make: BallsOfPose): BallsOfPose;
/**
 * The balls of an animal on four legs in any pose, before it is moved as a whole
 * by its gait and put in its place.
 * @param {import('./quad-pose.js').Gait} gait @param {Posed} posed @param {Spec} spec @returns {BallsOfPose}
 */
export function quadBalls(gait: import("./quad-pose.js").Gait, posed: Posed, spec: Spec): BallsOfPose;
/**
 * `head`: with the head. `ear`: with the left ear, the right one is its mirror.
 * `front`, `hind`: around a paw, from its place on the floor, for the left one.
 * `leg`: the radius of a ball half way up a leg. `ball`: its radius curled up.
 * `looks`: what it does by itself while it stands, as numbers added to the shape.
 */
export type Spec = {
    body: Ball[];
    rump?: Ball[];
    head: Ball[];
    tail?: Ball[];
    ear?: Ball[];
    front: Ball[];
    hind: Ball[];
    leg: number;
    ball?: number;
    looks?: Record<string, number>[];
};
export type Posed = {
    plan: import("./quad-pose.js").Plan;
    shape(s: Record<string, number>, pose: import("./quad-pose.js").Pose, m: import("./habits.js").Moment): void;
};
export type Ball = [number, number, number, number];
export type Balls = Ball[];
export type Triple = [number, number, number];
export type BallsOfPose = (how: string, k: number, more?: {
    far?: number;
    twist?: number;
    calm?: boolean;
    loose?: number;
}) => Balls;
