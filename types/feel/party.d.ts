/** @param {{ after?: number, calmAfter?: number }} [options] seconds */
export function createParty({ after, calmAfter }?: {
    after?: number;
    calmAfter?: number;
}): {
    /** The card has not come yet. */
    readonly waiting: boolean;
    /**
     * @param {(skipped: boolean) => void} then shows the card; `skipped`: a finger
     *   asked for it, so it must not take that same tap
     * @param {{ calm?: boolean }} [motion]
     */
    start(then: (skipped: boolean) => void, { calm }?: {
        calm?: boolean;
    }): void;
    /** @param {number} dt seconds */
    step(dt: number): void;
    /** A tap. @returns {boolean} it brought the card */
    skip(): boolean;
    /** The level is left: no card. */
    drop(): void;
};
/**
 * @file The moment between a level that is won and its card: the party first, then
 * the card (GF1, docs/game-feel.md). A tap skips to the card. No DOM and no timer:
 * the game's loop feeds it the time, so a hidden page holds it.
 */
/** Seconds of party before the card comes, with movement and in calm motion. */
export const CARD_AFTER: 0.95;
export const CARD_AFTER_CALM: 0.3;
