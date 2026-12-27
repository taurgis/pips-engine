/**
 * @file The moment between a level that is won and its card: the party first, then
 * the card (GF1, docs/game-feel.md). A tap skips to the card. No DOM and no timer:
 * the game's loop feeds it the time, so a hidden page holds it.
 */

/** Seconds of party before the card comes, with movement and in calm motion. */
export const CARD_AFTER = 0.95;
export const CARD_AFTER_CALM = 0.3;

/** @param {{ after?: number, calmAfter?: number }} [options] seconds */
export function createParty({ after = CARD_AFTER, calmAfter = CARD_AFTER_CALM } = {}) {
  let left = 0;
  /** @type {((skipped: boolean) => void) | null} */
  let card = null;

  function show(/** @type {boolean} */ skipped) {
    const mine = card;
    card = null;
    mine?.(skipped);
  }

  return {
    /** The card has not come yet. */
    get waiting() { return card !== null; },
    /**
     * @param {(skipped: boolean) => void} then shows the card; `skipped`: a finger
     *   asked for it, so it must not take that same tap
     * @param {{ calm?: boolean }} [motion]
     */
    start(then, { calm = false } = {}) {
      card = then;
      left = calm ? calmAfter : after;
    },
    /** @param {number} dt seconds */
    step(dt) {
      if (!card) return;
      left -= dt;
      if (left <= 0) show(false);
    },
    /** A tap. @returns {boolean} it brought the card */
    skip() {
      if (!card) return false;
      show(true);
      return true;
    },
    /** The level is left: no card. */
    drop() {
      card = null;
    },
  };
}
