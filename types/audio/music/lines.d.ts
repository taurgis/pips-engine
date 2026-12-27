/** One half of the written tune (0 the question, 1 the answer), counted from its start. */
export function phraseOf(theme: any, half: any): any;
/**
 * Phrase `index` of the piece: its role, which half of the tune, its notes and the first note after it.
 * A game whose pieces take turns says with `count` how many phrases of this tune came before, which sets
 * the role, and with `after` which theme plays the next phrase.
 *
 * @param {any} theme
 * @param {number} seed
 * @param {number} index
 * @param {{ count?: number, after?: any }} [turn]
 */
export function phraseAt(theme: any, seed: number, index: number, { count, after }?: {
    count?: number;
    after?: any;
}): {
    role: string;
    half: number;
    line: any;
    next: any;
};
/** Eight phrases, then again. The first question and answer are always as written. */
export const ROLES: readonly string[];
export const BARS_PER_PHRASE: 4;
