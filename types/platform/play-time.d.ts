/** @param {Date | number} [now] @returns {string} the local day as YYYY-MM-DD */
export function localDay(now?: Date | number): string;
/**
 * @param {any} save
 * @param {Date | number} [now]
 * @param {string} [counts] what a day counts, as `createPlayLimits` says
 * @returns {any} a copy of today's counters; those of another day count for nothing
 */
export function today(save: any, now?: Date | number, counts?: string): any;
/** @returns {number} whole minutes played today */
export function minutesToday(save: any, now?: Date): number;
/** @returns {boolean} true when today's time, extra time included, is used up */
export function limitReached(save: any, now?: Date): boolean;
/**
 * @file The play limits a grown-up can set, and what today's counters say.
 *
 * Nothing here changes the save. `play-limits.js` works out new counters
 * and the game keeps them.
 */
export const LIMIT_CHOICES: readonly number[];
export const BREAK_CHOICES: readonly number[];
/** Minutes a grown-up can add once the daily limit is reached. */
export const EXTRA_MINUTES: 15;
