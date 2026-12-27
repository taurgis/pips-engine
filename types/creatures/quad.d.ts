/** @typedef {import('./quad-pose.js').Triple} Triple */
/** @typedef {import('./quad-pose.js').Plan} Plan */
/** @typedef {import('./quad-pose.js').Shape} Shape */
/** @param {Plan} plan @returns {[string, string|null, Triple][]} each joint, its parent and its place */
export function jointsOf(plan: Plan): [string, string | null, Triple][];
/**
 * Every joint from the numbers. The root is left alone: the pose places that.
 * @param {Plan} plan @param {Rig} rig @param {Shape} s
 */
export function bendQuad(plan: Plan, rig: Rig, s: Shape): void;
export function legLength(plan: Plan, foot: string): number;
export type Triple = import("./quad-pose.js").Triple;
export type Plan = import("./quad-pose.js").Plan;
export type Shape = import("./quad-pose.js").Shape;
export type Rig = Record<string, {
    bone: any;
    rest: Triple;
    parent: Triple;
}>;
