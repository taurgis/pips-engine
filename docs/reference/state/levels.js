/**
 * @file What a game with levels lays on top of the state: a level that is solved, and one that is half played.
 * Trial for package D3 (docs/sharing.md).
 *
 * @param {any} state from `createState`
 * @param {{ earn(found: { part: number|null, moments: string[], feats: string[] }): any,
 *   completed(solved: number[], levelId: number): number|null }} game
 */
export function createLevels(state, { earn, completed }) {
  return {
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
      state.keep({ halfway });
      state.store();
    },
  };
}
