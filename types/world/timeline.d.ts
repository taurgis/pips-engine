/**
 * @file What takes time: moments that happen once, and movements from 0 to 1. One `update` a frame
 * runs what is due; `finish` brings everything to its end at once.
 */
/** @typedef {{ at: number, long: number, run: (k: number) => void, keep: boolean, done: boolean }} Part */
export function createTimeline(): {
    readonly time: number;
    /** Seconds from the start until the last part is over. */
    readonly long: number;
    readonly done: boolean;
    /** Something that happens once. `keep`: it also happens when the timeline is finished early,
     *  because there is something to see of it. @param {number} at @param {() => void} run */
    at(at: number, run: () => void, { keep }?: {
        keep?: boolean;
    }): void;
    /** A movement: `run` gets 0 to 1 on every frame from `at`, and exactly 1 at its end.
     *  @param {number} at @param {number} long @param {(k: number) => void} run */
    span(at: number, long: number, run: (k: number) => void): void;
    /** Not to be done before this many seconds. @param {number} at */
    until(at: number): void;
    /** @param {number} dt */
    update(dt: number): void;
    /** To the end: what was marked `keep` still happens, nothing else does. */
    finish(): void;
};
export type Part = {
    at: number;
    long: number;
    run: (k: number) => void;
    keep: boolean;
    done: boolean;
};
