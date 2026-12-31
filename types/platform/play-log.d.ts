/** The field of a save: any value in, a safe log out. @param {unknown} input @returns {PlayLog} */
export function cleanLog(input: unknown): PlayLog;
/**
 * Before today's counters are written: the day they were of, if it is over, goes into the log.
 *
 * @param {any} save
 * @param {string} [counts] what a day counts, as `createPlayLimits` says
 * @returns {{ playLog?: PlayLog }} to keep; empty when nothing changes, or the game keeps no log
 */
export function fileDay(save: any, now?: Date, counts?: string): {
    playLog?: PlayLog;
};
/**
 * The days up to today, the oldest first, also those without play.
 *
 * @returns {{ day: string, minutes: number, finished: number }[]}
 */
export function playedDays(save: any, days?: number, now?: Date, counts?: string): {
    day: string;
    minutes: number;
    finished: number;
}[];
/**
 * Two tabs, one log. What this tab filed since `base` is added; a day that both have filed is the same day,
 * so the longer one stands. A day that the other tab erased, by starting again, stays erased.
 */
export function mergeLog(base?: {}, ours?: {}, theirs?: {}): PlayLog;
/** So many days with play are kept, and the page shows so many days of the calendar. */
export const LOG_DAYS: 28;
export const WEEK_DAYS: 7;
/**
 * by local day, the oldest first
 */
export type PlayLog = Record<string, [seconds: number, finished: number]>;
