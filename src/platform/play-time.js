/**
 * @file The play limits a grown-up can set, and what today's counters say.
 *
 * Nothing here changes the save. `play-limits.js` works out new counters
 * and the game keeps them.
 */

export const LIMIT_CHOICES = Object.freeze([0, 15, 30, 45, 60]);
export const BREAK_CHOICES = Object.freeze([0, 3, 5, 10]);
/** Minutes a grown-up can add once the daily limit is reached. */
export const EXTRA_MINUTES = 15;

/** @param {Date | number} [now] @returns {string} the local day as YYYY-MM-DD */
export function localDay(now = new Date()) {
  const date = now instanceof Date ? now : new Date(now);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * @param {any} save
 * @param {Date | number} [now]
 * @param {string} [counts] what a day counts, as `createPlayLimits` says
 * @returns {any} a copy of today's counters; those of another day count for nothing
 */
export function today(save, now = new Date(), counts = 'levels') {
  const day = localDay(now);
  // The order is that of the save, which has a checksum over it.
  return save.playToday?.day === day ? { ...save.playToday } : { day, seconds: 0, bonus: 0, [counts]: 0, sinceBreak: 0 };
}

/** @returns {number} whole minutes played today */
export function minutesToday(save, now = new Date()) {
  return Math.floor(today(save, now).seconds / 60);
}

/** @returns {boolean} true when today's time, extra time included, is used up */
export function limitReached(save, now = new Date()) {
  const limit = save.parental?.limitMin || 0;
  if (!limit) return false;
  const { seconds, bonus } = today(save, now);
  return seconds >= (limit + bonus) * 60;
}
