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
export function partByPart({ opensNext, mayMiss }?: {
    opensNext?: number;
    mayMiss?: number;
}): Rule;
/**
 * A level is open when at most one level before it is unsolved and the first level of its part is solved. Next is
 * the first level that waits, and the other one the second.
 *
 * @returns {Rule}
 */
export function oneBehind(): Rule;
/**
 * @param {Object} options
 * @param {number} [options.size] the levels in a part
 * @param {number} [options.firstLessons] levels 1 to this one open one at a time: none of them can be passed over
 * @param {Rule} options.rule which levels are open after that: `partByPart()` or `oneBehind()`
 */
export function createJourney({ size, firstLessons, rule }: {
    size?: number;
    firstLessons?: number;
    rule: Rule;
}): {
    partOf: (levelId: number) => number;
    levelAt: (part: number, n: number) => number;
    isOpen: (id: number, solved: readonly number[]) => boolean;
    /** What Play and Next open; level 1 when all are solved. `count`: how many levels are live. */
    nextLevel: (solved: readonly number[], count: number) => number;
    /** Another open unsolved level than the next one, for the small button on the solved card, or null. */
    otherLevel: (solved: readonly number[], count: number) => number | null;
    /** The part that solving `levelId` completes, or null. A level may have been passed over.
     * @param {readonly number[]} solved @param {number} levelId @returns {number|null} */
    completedPart(solved: readonly number[], levelId: number): number | null;
    /** The parts of which every level is solved, in order. @param {readonly number[]} solved @returns {number[]} */
    finishedParts(solved: readonly number[]): number[];
};
/**
 * What a rule gets to work with.
 */
export type Shape = {
    /**
     * the part of a level
     */
    partOf: (levelId: number) => number;
    /**
     * the level at place `n` of a part
     */
    levelAt: (part: number, n: number) => number;
    /**
     * how many levels of a part are solved
     */
    solvedIn: (part: number, solved: readonly number[]) => number;
    /**
     * whether a level is open
     */
    isOpen: (id: number, solved: readonly number[]) => boolean;
};
/**
 * `opens` is asked only for an unsolved level after the first lessons are solved
 */
export type Rule = (shape: Shape) => {
    opens(id: number, solved: readonly number[]): boolean;
    nextLevel(solved: readonly number[], count: number): number;
    otherLevel(solved: readonly number[], count: number): number | null;
};
