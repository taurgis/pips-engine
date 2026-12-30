/**
 * @file Counting play time per local day, for the grown-ups corner.
 *
 * Time counts only while a level is open, and never leaves the device. A limit
 * never interrupts a level: `finish()` says what follows a level that has ended.
 * Nothing is changed here: each function returns the new `playToday`, and the
 * game keeps it. What today's counters say is in `play-time.js`.
 *
 * A game counts what it has: `levels`, or `days` in a game of days. What is said
 * here of a level then holds for a day.
 */

import { EXTRA_MINUTES, limitReached, today } from './play-time.js';

/**
 * @param {{ counts?: string }} [options] the name of the counter in `playToday`
 */
export function createPlayLimits({ counts = 'levels' } = {}) {
  return {
    counts,
    /**
     * Add played seconds. One step counts for at most 5, so that a sleeping
     * device does not use up the day.
     *
     * @param {any} save
     * @param {number} seconds
     * @returns {Object} the new `playToday`
     */
    add(save, seconds, now = new Date()) {
      const playToday = today(save, now, counts);
      playToday.seconds += Math.max(0, Math.min(5, seconds));
      return playToday;
    },

    /**
     * Count one finished level, and say which rest follows it: `'limit'` needs
     * a grown-up to go on, `'break'` is a soft reminder and starts counting
     * again once given.
     *
     * @param {any} save
     * @returns {{ playToday: Object, rest: 'limit'|'break'|null }}
     */
    finish(save, now = new Date()) {
      const playToday = today(save, now, counts);
      playToday[counts] += 1;
      playToday.sinceBreak += 1;
      if (limitReached({ ...save, playToday }, now)) return { playToday, rest: 'limit' };
      const every = save.parental?.breakEvery || 0;
      if (every > 0 && playToday.sinceBreak >= every) {
        playToday.sinceBreak = 0;
        return { playToday, rest: 'break' };
      }
      return { playToday, rest: null };
    },

    /**
     * A grown-up gives a little more time today. A level is never interrupted,
     * so the day can be far over its limit: the extra minutes count from now then.
     *
     * @param {any} save
     * @returns {Object} the new `playToday`
     */
    more(save, now = new Date()) {
      const playToday = today(save, now, counts);
      const limit = save.parental?.limitMin || 0;
      const over = limit ? Math.floor(playToday.seconds / 60) - limit : 0;
      playToday.bonus = Math.max(playToday.bonus, over) + EXTRA_MINUTES;
      return playToday;
    },
  };
}

/** The limits of a game that counts levels. */
export const levelLimits = createPlayLimits();
