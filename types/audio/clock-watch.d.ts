/**
 * @param {() => number} now milliseconds, by a clock that always runs
 * @param {() => boolean} wanted whether something should be heard
 * @param {() => void} wake
 */
export function createClockWatch(now: () => number, wanted: () => boolean, wake: () => void): {
    /** The timer starts: the clock counts as moving from now. */
    begin(): void;
    look(ctx: any): void;
};
