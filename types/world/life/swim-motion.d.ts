/**
 * A smooth way through places.
 * @param {number[][]} points
 * @returns {(k: number) => { p: number[], d: number[] }} the place, and the way it is heading, at `k` from 0 to 1
 */
export function route(points: number[][]): (k: number) => {
    p: number[];
    d: number[];
};
/**
 * What `value` was over the last moment, evened out: a body that turns takes its
 * time, also where the way it goes doubles back.
 */
export function lag(value: any, f: any, long?: number): number;
/** One beat in two: quick while it pushes (up to `quick`), then slowly back. Gives 0, 1, 0. */
export function stroke(phase: any, quick: any): number;
/** Shut eyes for a moment now and then: the height of an eye at time `t`. */
export function blink(t: any, every?: number): number;
export function clamp(v: any): number;
export function span(t: any, from: any, to: any): number;
export function ease(k: any): number;
export function mix(a: any, b: any, k: any): any;
export function over(k: any): number;
export function arch(t: any, from: any, to: any): number;
/** How thin somebody is behind the glass: there is no room behind a painted porthole. */
export const FLAT: 0.12;
export function away(x: any): 1 | -1;
