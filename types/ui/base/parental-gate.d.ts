/**
 * Build a random challenge: 7 × 8 or 37 + 48. Never just "type this number":
 * many 7-year-olds can read number words.
 *
 * @param {() => number} [rng] - Random source in [0, 1) (injectable for tests).
 * @returns {GateChallenge}
 */
export function makeChallenge(rng?: () => number): GateChallenge;
/**
 * For a game that teaches the sums above: 14 × 7 or 26 × 8. Give it to `setChallenge`.
 *
 * @param {() => number} [rng] - Random source in [0, 1) (injectable for tests).
 * @returns {GateChallenge}
 */
export function hardChallenge(rng?: () => number): GateChallenge;
/** Which question the gate asks, everywhere. Called once by a game, at the start. @param {typeof makeChallenge} next */
export function setChallenge(next: typeof makeChallenge): void;
/**
 * The question as words only (no digits), plus the operator word, so that the
 * numbers cannot be copied by a child who has not learned to read them yet.
 *
 * @param {GateChallenge} challenge
 * @param {string} locale
 * @returns {{ words: string, kind: string }}
 */
export function challengeWords(challenge: GateChallenge, locale: string): {
    words: string;
    kind: string;
};
/**
 * The same text with those digits as 0 to 9.
 *
 * @param {string} text
 * @returns {string}
 */
export function toAsciiDigits(text: string): string;
/**
 * Is the typed text the right answer?
 *
 * @param {GateChallenge} challenge
 * @param {string} typed - Digits from the number keys or a keyboard.
 * @returns {boolean}
 */
export function isCorrect(challenge: GateChallenge, typed: string): boolean;
/**
 * @typedef {Object} GateState
 * @property {number} fails - Wrong answers since the last cooldown/success.
 * @property {number} lockedUntil - Until when the keypad is locked, in ms of the clock that `now` is of.
 */
/** @returns {GateState} */
export function createGateState(): GateState;
/** @param {GateState} state @param {number} now ms, of a clock that only goes forward @returns {number} Seconds left (0 when open). */
export function lockSecondsLeft(state: GateState, now: number): number;
/**
 * Record one attempt. Three wrong answers lock the gate for a short cooldown.
 *
 * @param {GateState} state
 * @param {boolean} ok
 * @param {number} now - ms, of the same clock as for `lockSecondsLeft`.
 * @returns {{ state: GateState, locked: boolean, triesLeft: number }}
 */
export function registerAttempt(state: GateState, ok: boolean, now: number): {
    state: GateState;
    locked: boolean;
    triesLeft: number;
};
export const GATE_COOLDOWN_MS: 30000;
/** Longest answer the keypad accepts: the largest is 29 × 9. */
export const GATE_MAX_DIGITS: 3;
export function nextChallenge(): GateChallenge;
export type GateState = {
    /**
     * - Wrong answers since the last cooldown/success.
     */
    fails: number;
    /**
     * - Until when the keypad is locked, in ms of the clock that `now` is of.
     */
    lockedUntil: number;
};
export type GateChallenge = {
    /**
     * - Question style.
     */
    kind: "times" | "plus";
    /**
     * - First number.
     */
    a: number;
    /**
     * - Second number.
     */
    b: number;
    /**
     * - Expected result.
     */
    answer: number;
};
