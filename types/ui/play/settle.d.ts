/** @param {Pick<Document, 'addEventListener'>|undefined} page @param {() => number} [now] */
export function createSettle(page: Pick<Document, "addEventListener"> | undefined, now?: () => number): {
    wait: (buttons: Iterable<Element>, { card }?: {
        card?: boolean;
    }) => void;
    guard: (node: HTMLElement) => void;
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
 * @file A button that has only just appeared waits a moment before a finger counts. A child often
 * taps the same place again: the second tap on Next would land on a button of the next level. A
 * card comes by itself, after the last move, and may come right under a finger that is still
 * tapping on the board. So its buttons also wait until there was no tap for a moment, or else for
 * a while at most: a child who keeps on tapping sees what was earned, and is not held up for long.
 * A tap counts by when the finger landed: a slow device hears of it late. Home answers at once,
 * and so does a key.
 *
 * `wait` and `guard` do this. `come` and `takes` are the older way, for a card alone and without
 * the wait of every button.
 */
/** Long enough for a second and a third tap, short enough not to be felt by somebody who reads. */
export const SETTLE_MS: 600;
/** A pause this long between two taps: the finger is not hammering. */
export const QUIET_MS: 500;
/** From then on a tap counts, however the taps came. */
export const LATEST_MS: 2000;
