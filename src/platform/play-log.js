/**
 * @file The days before today, for the page "How it is going" in the grown-ups corner: how long was
 * played, and how many levels (rounds, days) were finished. The last 28 days on which was played, on this
 * device only; the page shows those of the last four weeks.
 *
 * Today stays in `playToday`. A day goes into the log once, when the first second of a later day is
 * counted, so there is nothing to keep in step. Nothing here changes the save: each function returns
 * what the game keeps. A game takes part when its save has a field `playLog`.
 */

import { isObject } from './save-fields.js';
import { localDay } from './play-time.js';

/** So many days with play are kept, and the page shows so many days of the calendar. */
export const LOG_DAYS = 28;
export const WEEK_DAYS = 7;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** @typedef {Record<string, [seconds: number, finished: number]>} PlayLog by local day, the oldest first */

/** @returns {string} the local day so many days before `now` */
const dayBefore = (now, days) => {
  const date = new Date(now);
  // Noon: a day of 23 or 25 hours cannot move it to another date.
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return localDay(date);
};

const whole = (value, most) => (Number.isFinite(value) ? Math.max(0, Math.min(most, Math.floor(value))) : 0);

/** The field of a save: any value in, a safe log out. @param {unknown} input @returns {PlayLog} */
export function cleanLog(input) {
  const days = Object.entries(isObject(input) ? input : {})
    .filter(([day, kept]) => DAY.test(day) && Array.isArray(kept))
    .map(([day, kept]) => [day, [whole(kept[0], 86400), whole(kept[1], 9999)]])
    .filter(([, [seconds]]) => Number(seconds) > 0)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return Object.fromEntries(days.slice(-LOG_DAYS));
}

/**
 * Before today's counters are written: the day they were of, if it is over, goes into the log.
 *
 * @param {any} save
 * @param {string} [counts] what a day counts, as `createPlayLimits` says
 * @returns {{ playLog?: PlayLog }} to keep; empty when nothing changes, or the game keeps no log
 */
export function fileDay(save, now = new Date(), counts = 'levels') {
  const { playLog, playToday } = save;
  const day = localDay(now);
  if (!playLog || !playToday?.day || playToday.day === day) return {};
  const all = { ...playLog, [playToday.day]: [playToday.seconds, playToday[counts]] };
  // A day after today comes from a clock that was wrong. No day goes for being old: a clock that is far
  // ahead once would take them all.
  return { playLog: cleanLog(Object.fromEntries(Object.entries(all).filter(([name]) => name < day))) };
}

/**
 * The days up to today, the oldest first, also those without play.
 *
 * @returns {{ day: string, minutes: number, finished: number }[]}
 */
export function playedDays(save, days = WEEK_DAYS, now = new Date(), counts = 'levels') {
  const { playLog = {}, playToday } = save;
  const known = playToday?.day ? { ...playLog, [playToday.day]: [playToday.seconds, playToday[counts]] } : playLog;
  return Array.from({ length: days }, (_, i) => dayBefore(now, days - 1 - i))
    .map((day) => ({ day, minutes: Math.floor((known[day]?.[0] ?? 0) / 60), finished: known[day]?.[1] ?? 0 }));
}

/**
 * Two tabs, one log. What this tab filed since `base` is added; a day that both have filed is the same day,
 * so the longer one stands. A day that the other tab erased, by starting again, stays erased.
 */
export function mergeLog(base = {}, ours = {}, theirs = {}) {
  const filed = Object.entries(ours).filter(([day, [seconds]]) => seconds !== base[day]?.[0] && !(theirs[day]?.[0] >= seconds));
  return cleanLog({ ...theirs, ...Object.fromEntries(filed) });
}
