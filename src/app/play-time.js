/**
 * @file Counts the time a level is open, for the limit in the grown-ups corner,
 * and keeps it in the save without writing every frame.
 */

import { levelLimits } from '../platform/play-limits.js';
import { fileDay } from '../platform/play-log.js';
import { limitReached } from '../platform/play-time.js';

const STORE_EVERY_S = 10;

/**
 * @param {() => { save: any, keep(patch: Object): void, store(): void }} state the game's state, once it is there
 * @param {ReturnType<typeof import('../platform/play-limits.js').createPlayLimits>} [limits] what the game counts
 */
export function createPlayTime(state, limits = levelLimits) {
  let unstored = 0;

  function store() {
    unstored = 0;
    state().store();
  }

  // Seconds counted here mean that the state is there.
  const storeCounted = () => {
    if (unstored) store();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) storeCounted();
  });
  window.addEventListener('pagehide', storeCounted);

  return {
    store: storeCounted,
    /**
     * @param {number} dt seconds that a level was open
     * @returns {boolean} true the one time that today's limit is passed
     */
    add(dt) {
      const before = limitReached(state().save);
      state().keep({ ...fileDay(state().save, new Date(), limits.counts), playToday: limits.add(state().save, dt) });
      unstored += dt;
      if (unstored >= STORE_EVERY_S) store();
      return !before && limitReached(state().save);
    },
    /**
     * Count a finished level (in a game of days, a day).
     * @returns {'limit'|'break'|null} what follows it
     */
    done() {
      const { playToday, rest } = limits.finish(state().save);
      state().keep({ ...fileDay(state().save, new Date(), limits.counts), playToday });
      store();
      return rest;
    },
  };
}
