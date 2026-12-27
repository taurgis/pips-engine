/** A number from 0 to 1 that stays the same for the same two. */
export function chance(a: any, b: any): number;
/**
 * A number that goes from one value to the next, resting at each. `keys` are
 * `[time, value]` in order; before the first and after the last it holds still.
 * @param {number} t @param {number[][]} keys
 */
export function track(t: number, keys: number[][]): any;
/**
 * A flight through points, without a corner and without a stop on the way.
 * `keys` are `[time, x, y, z]` in order. It sets off from the first and comes to
 * rest at the last; where two keys in a row are at the same point, it waits.
 * @param {number} t @param {number[][]} keys @param {number[]} [out]
 */
export function flight(t: number, keys: number[][], out?: number[]): number[];
/**
 * A step aside now and then: in each `slot` seconds at most one of `doings`,
 * picked by `[name, share]`. Returns the name, how far it is in (0 to 1, smooth)
 * and the seconds since the slot began.
 * @param {number} t @param {number} seed who @param {[string, number][]} doings
 */
export function fidget(t: number, seed: number, doings: [string, number][], slot?: number): {
    what: string;
    much: number;
    t: number;
    side: number;
};
/** Eyes: 1 open, down to 0.1 for a blink now and then. */
export function blink(t: any, seed: any): number;
/**
 * Every `every` seconds something may happen for `long` of them: how far into it
 * we are (0 to 1), or -1 when nothing is going on.
 */
export function now(t: any, seed: any, every: any, long: any, often?: number): number;
export function clamp(x: any): any;
export function mix(a: any, b: any, k: any): any;
export function ease(from: any, to: any, x: any): number;
export function during(from: any, to: any, x: any, ramp?: number): number;
export function arch(from: any, to: any, x: any): number;
