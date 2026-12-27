/** @returns {string} the local day as YYYY-MM-DD */
export function localDay(now?: Date): string;
/** @returns {Object} a copy of today's counters; those of another day count for nothing */
export function today(save: any, now?: Date): any;
/** @returns {number} whole minutes played today */
export function minutesToday(save: any, now?: Date): number;
/** @returns {boolean} true when today's time, extra time included, is used up */
export function limitReached(save: any, now?: Date): boolean;
/**
 * @file The play limits a grown-up can set, and what today's counters say.
 *
 * Nothing here changes the save. `platform/play-limits.js` works out new
 * counters and `app/state.js` keeps them.
 */
export const LIMIT_CHOICES: readonly number[];
export const BREAK_CHOICES: readonly number[];
/** Minutes a grown-up can add once the daily limit is reached. */
export const EXTRA_MINUTES: 15;
