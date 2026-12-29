/** @file What a game with levels lays on top of the state: a level that is solved, and one that is half played. */

import { same } from './merge.js';

/**
 * @template {{ readonly save: any, fresh(): boolean, change(patch: any): void, keep(patch: any): void, store(): void }} State
 * @param {State} state from `createState`
 * @param {Object} game
 * @param {(found: { part: number|null, moments: string[], feats: string[] }) => any} game.earn what solving brings:
 *   null, or what goes to `newest` (with `feat` for a new one)
 * @param {(solved: number[], levelId: number) => number|null} game.completed the part that the level finishes
 * @param {boolean} [game.skipSame] a half-played level that is the same as the stored one is not written again
 * @returns {State & {
 *   solved(levelId: number, moments?: string[]): { isNew: boolean, earned: any },
 *   keepHalfway(halfway: any): void,
 * }} the state itself, with these two on top
 */
export function createLevels(state, { earn, completed, skipSame = false }) {
  return Object.assign(state, {
    /** A level is solved: store that, and the one thing it brings. @param {number} levelId @param {string[]} [moments] */
    solved(levelId, moments = []) {
      // Another tab may have solved the rest of the part, or had the moment already.
      state.fresh();
      const { save } = state;
      const isNew = !save.solved.includes(levelId);
      const earned = earn({ part: completed(save.solved, levelId), moments, feats: save.feats });
      const patch = {};
      if (isNew) patch.solved = [...save.solved, levelId];
      if (earned && 'feat' in earned) patch.feats = [...save.feats, earned.feat];
      if (earned) patch.newest = earned;
      if (Object.keys(patch).length) state.change(patch);
      return { isNew, earned };
    },
    /** The half-played level: written at once, for the page may be dropped any moment. No screen shows it. */
    keepHalfway(halfway) {
      if (skipSame && same(halfway, state.save.halfway)) return;
      state.keep({ halfway });
      state.store();
    },
  });
}
