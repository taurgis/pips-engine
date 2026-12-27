/** @typedef {import('./quad-pose.js').Shape} Shape */
/**
 * What a pose is read with. `t`: the time, shifted per animal. `seed`: a number
 * of its own, so that two rabbits do not move together. `calm`: calm motion.
 * `still`: nothing that it does by itself (the balls that measure it).
 * @typedef {{ t: number, seed: number, calm: boolean, still?: boolean }} Moment
 */
/** Eyes that shut for a moment every few seconds. @param {Shape} s @param {Moment} moment */
export function blinkNow(s: Shape, { t, seed }: Moment): void;
/** What every standing animal does: it breathes. In calm motion that is all. @param {Shape} s @param {Moment} moment */
export function breathe(s: Shape, { t, seed }: Moment): void;
/** The head turns to somewhere, stays a while, and comes back. @param {Shape} s @param {Moment} moment */
export function lookAbout(s: Shape, { t, seed }: Moment, every?: number, far?: number): void;
export type Shape = import("./quad-pose.js").Shape;
/**
 * What a pose is read with. `t`: the time, shifted per animal. `seed`: a number
 * of its own, so that two rabbits do not move together. `calm`: calm motion.
 * `still`: nothing that it does by itself (the balls that measure it).
 */
export type Moment = {
    t: number;
    seed: number;
    calm: boolean;
    still?: boolean;
};
