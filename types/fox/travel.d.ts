/**
 * What his body does in a pose. `more` is the pose itself: `far`, `low`, `turn`, `y`, `calm`.
 * @param {How} how @param {number} [k] @param {PipMore} [more] @returns {Sheet}
 */
export function travelSheet(how: How, k?: number, more?: PipMore): Sheet;
/** @typedef {'stand'|'go'|'turn'|'gather'|'curl'|'ball'|'leap'|'peek'|'climb'|'nest'|'cheer'} How */
/** `far`: the ground covered; `low`: how far a roof is over him; `turn`: which way he faces; `y`: how high he is on a ladder.
 *  @typedef {{ far?: number, low?: number, turn?: number, y?: number, calm?: boolean }} PipMore */
/** @typedef {import('./sheet.js').Sheet} Sheet */
/** The size a game places him at for which the numbers in world units below are meant: its group is
 *  scaled to this. At another size his steps cover more or less ground, so that no paw slides. */
export const TRAVEL_SIZE: 0.56;
/** World units in one model unit at that size. */
export const TRAVEL_UNIT: number;
/** A trot: the two paws of a diagonal together, each down for less than half of a round. */
export const STRIDE: 0.54;
export const DUTY: 0.4;
/** The front paws; each hind paw goes with the front paw of the other side. */
export const PHASE: Readonly<{
    L: number;
    R: number;
}>;
/** The ground covered by a paw on the ladder, and the share of the round that it holds. */
export const RUNG: 0.44;
export function duck(how: How, low?: number): number;
export function pawsApart(a: Sheet, b: Sheet): number;
export type How = "stand" | "go" | "turn" | "gather" | "curl" | "ball" | "leap" | "peek" | "climb" | "nest" | "cheer";
/**
 * `far`: the ground covered; `low`: how far a roof is over him; `turn`: which way he faces; `y`: how high he is on a ladder.
 */
export type PipMore = {
    far?: number;
    low?: number;
    turn?: number;
    y?: number;
    calm?: boolean;
};
export type Sheet = import("./sheet.js").Sheet;
