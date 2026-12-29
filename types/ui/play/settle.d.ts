/** @param {Pick<Document, 'addEventListener'>|undefined} page @param {() => number} [now] */
export function createSettle(page: Pick<Document, "addEventListener"> | undefined, now?: () => number): {
    takes: (event?: MouseEvent) => boolean;
    /**
     * A card has come. With the card itself, a tap that does not count yet goes
     * no further; without it, the buttons ask `takes`.
     *
     * @param {HTMLElement} [card]
     */
    come(card?: HTMLElement): void;
};
/**
 * @file A card comes by itself, after the last move, and may come right under a
 * finger that is still tapping on the board. So its buttons take a tap only once
 * there was no tap for a moment, or else after a while: a child who keeps on
 * tapping sees what was earned, and is not held up for long. A tap counts by when
 * the finger landed: a slow device hears of it late, after the card has come.
 */
/** A pause this long between two taps: the finger is not hammering. */
export const QUIET_MS: 500;
/** From then on a tap counts, however the taps came. */
export const LATEST_MS: 2000;
