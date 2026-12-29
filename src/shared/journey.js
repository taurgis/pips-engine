/**
 * @file The shape of a game with levels: parts of a fixed number of levels, the first few one at a time, and which
 * levels are open. Pure facts. A game keeps its own table of places.
 */

/**
 * What a rule gets to work with.
 *
 * @typedef {Object} Shape
 * @property {(levelId: number) => number} partOf the part of a level
 * @property {(part: number, n: number) => number} levelAt the level at place `n` of a part
 * @property {(part: number, solved: readonly number[]) => number} solvedIn how many levels of a part are solved
 * @property {(id: number, solved: readonly number[]) => boolean} isOpen whether a level is open
 */

/**
 * @typedef {(shape: Shape) => {
 *   opens(id: number, solved: readonly number[]): boolean,
 *   nextLevel(solved: readonly number[], count: number): number,
 *   otherLevel(solved: readonly number[], count: number): number|null,
 * }} Rule `opens` is asked only for an unsolved level after the first lessons are solved
 */

/**
 * A part opens when `opensNext` levels of the part before it are solved. Within a part the first level comes first;
 * after it a level is open when at most `mayMiss` before it in that part are unsolved.
 *
 * Next is the first open unsolved level after the highest one that was solved, else the first open unsolved one.
 *
 * @param {{ opensNext?: number, mayMiss?: number }} [options]
 * @returns {Rule}
 */
export function partByPart({ opensNext = 8, mayMiss = 2 } = {}) {
  return ({ partOf, levelAt, solvedIn, isOpen }) => {
    /** The open levels that are not solved, in order. */
    const waiting = (solved, count) => {
      const found = [];
      for (let id = 1; id <= count; id++) if (!solved.includes(id) && isOpen(id, solved)) found.push(id);
      return found;
    };
    const nextLevel = (solved, count) => {
      const highest = solved.reduce((most, id) => (id <= count ? Math.max(most, id) : most), 0);
      const open = waiting(solved, count);
      return open.find((id) => id > highest) ?? open[0] ?? 1;
    };
    return {
      opens(id, solved) {
        const part = partOf(id);
        if (part > 1 && solvedIn(part - 1, solved) < opensNext) return false;
        const first = levelAt(part, 1);
        if (id === first) return true;
        if (!solved.includes(first)) return false;
        let missing = 0;
        for (let before = first; before < id; before++) if (!solved.includes(before)) missing += 1;
        return missing <= mayMiss;
      },
      nextLevel,
      otherLevel(solved, count) {
        const next = nextLevel(solved, count);
        const open = waiting(solved, count).filter((id) => id !== next);
        return open.find((id) => id > next) ?? open[0] ?? null;
      },
    };
  };
}

/**
 * A level is open when at most one level before it is unsolved and the first level of its part is solved. Next is
 * the first level that waits, and the other one the second.
 *
 * @returns {Rule}
 */
export function oneBehind() {
  return ({ partOf, levelAt, isOpen }) => {
    /** The open levels that are not solved, in order: two at most. */
    const waiting = (solved, count) => {
      const found = [];
      for (let id = 1; id <= count && found.length < 2; id++) if (!solved.includes(id) && isOpen(id, solved)) found.push(id);
      return found;
    };
    return {
      opens(id, solved) {
        const first = levelAt(partOf(id), 1);
        if (id !== first && !solved.includes(first)) return false;
        let missing = 0;
        for (let before = 1; before < id && missing < 2; before++) if (!solved.includes(before)) missing += 1;
        return missing < 2;
      },
      nextLevel: (solved, count) => waiting(solved, count)[0] ?? 1,
      otherLevel: (solved, count) => waiting(solved, count)[1] ?? null,
    };
  };
}

/**
 * @param {Object} options
 * @param {number} [options.size] the levels in a part
 * @param {number} [options.firstLessons] levels 1 to this one open one at a time: none of them can be passed over
 * @param {Rule} options.rule which levels are open after that: `partByPart()` or `oneBehind()`
 */
export function createJourney({ size = 10, firstLessons = 4, rule }) {
  /** The part of a level, from 1. @param {number} levelId */
  const partOf = (levelId) => Math.ceil(levelId / size);
  /** The level at place `n` of a part, both from 1. @param {number} part @param {number} n */
  const levelAt = (part, n) => (part - 1) * size + n;
  /** @param {number} part @param {readonly number[]} solved */
  const solvedIn = (part, solved) => {
    let count = 0;
    for (let n = 1; n <= size; n++) if (solved.includes(levelAt(part, n))) count += 1;
    return count;
  };
  const lessonsDone = (id, solved) => {
    for (let lesson = 1; lesson < id && lesson <= firstLessons; lesson++) if (!solved.includes(lesson)) return false;
    return true;
  };
  const { opens, nextLevel, otherLevel } = rule({
    partOf, levelAt, solvedIn, isOpen: (id, solved) => isOpen(id, solved),
  });
  /** A solved level stays open. @param {number} id @param {readonly number[]} solved */
  function isOpen(id, solved) {
    if (solved.includes(id)) return true;
    return lessonsDone(id, solved) && opens(id, solved);
  }

  return {
    partOf,
    levelAt,
    isOpen,
    /** What Play and Next open; level 1 when all are solved. `count`: how many levels are live. */
    nextLevel,
    /** Another open unsolved level than the next one, for the small button on the solved card, or null. */
    otherLevel,
    /** The part that solving `levelId` completes, or null. A level may have been passed over.
     * @param {readonly number[]} solved @param {number} levelId @returns {number|null} */
    completedPart(solved, levelId) {
      if (solved.includes(levelId)) return null;
      const part = partOf(levelId);
      for (let n = 1; n <= size; n++) {
        const id = levelAt(part, n);
        if (id !== levelId && !solved.includes(id)) return null;
      }
      return part;
    },
    /** The parts of which every level is solved, in order. @param {readonly number[]} solved @returns {number[]} */
    finishedParts(solved) {
      const parts = [...new Set(solved.map(partOf))].filter((part) => solvedIn(part, solved) === size);
      return parts.sort((a, b) => a - b);
    },
  };
}
