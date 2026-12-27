/**
 * @param {import('../quad-pose.js').Shape} s starts at rest
 * @param {import('../quad-pose.js').Pose} pose
 * @param {import('../habits.js').Moment} m
 */
export function shape(s: import("../quad-pose.js").Shape, pose: import("../quad-pose.js").Pose, m: import("../habits.js").Moment): void;
/** How far the ball reaches from its middle, spines and all. */
export const BALL: 0.34;
/** @type {import('../quad-pose.js').Plan} */
export const plan: import("../quad-pose.js").Plan;
/** @type {import('../quad-pose.js').Gait} */
export const gait: import("../quad-pose.js").Gait;
/**
 * The balls around its shapes at rest, which follow every pose (balls.js).
 * @type {import('../balls.js').Spec}
 */
export const spec: import("../balls.js").Spec;
