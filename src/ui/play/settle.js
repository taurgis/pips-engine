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
export const SETTLE_MS = 600;
/** A pause this long between two taps: the finger is not hammering. */
export const QUIET_MS = 500;
/** From then on a tap counts, however the taps came. */
export const LATEST_MS = 2000;

/** @param {Pick<Document, 'addEventListener'>|undefined} page @param {() => number} [now] */
export function createSettle(page, now = () => performance.now()) {
  let last = -Infinity;
  /** The finger that landed before the last one. */
  let before = -Infinity;
  let shown = 0;
  let open = true;
  /** When each button appeared, and whether a card brought it. @type {WeakMap<Element, { at: number, card: boolean }>} */
  const since = new WeakMap();
  /** The buttons that still wait. @type {WeakSet<Element>} */
  const held = new WeakSet();
  /** Those whose `aria-disabled` was set here. @type {WeakSet<Element>} */
  const marked = new WeakSet();
  // On the way down, so that the answer is there before the click.
  page?.addEventListener?.('pointerdown', (event) => {
    const at = Math.min(event?.timeStamp || Infinity, now());
    // A finger that landed before the card came cannot have meant it.
    open ||= at >= shown && (at - last >= QUIET_MS || at - shown >= LATEST_MS);
    before = last;
    last = at;
  }, true);

  /** Whether this tap on the card counts. A key counts at once. @param {MouseEvent} [event] */
  const takes = (event) => open || !(event?.detail > 0);

  /**
   * Whether the finger of this click came down too soon on a button that waited. By when it landed,
   * not by when it is heard: a slow device hears of it after the wait is over.
   *
   * @param {Element} button @param {number} heard the click's `timeStamp`
   */
  function tooSoon(button, heard) {
    const came = since.get(button);
    if (!came || !(heard > 0)) return false;
    // A click without a finger seen to land just before has only its own time.
    const seen = heard - last < LATEST_MS;
    const landed = seen ? Math.min(last, heard) : heard;
    if (landed < came.at + SETTLE_MS) return true;
    return came.card && seen && landed - before < QUIET_MS && landed - came.at < LATEST_MS;
  }

  /**
   * These buttons have just appeared. One that the game itself has switched off is left as it is.
   * One that the game has switched on, with `aria-disabled="false"`, waits without that attribute:
   * it stays the game's to write.
   *
   * @param {Iterable<Element>} buttons
   * @param {{ card?: boolean }} [options] `card`: it came by itself, so it also waits for a pause
   */
  function wait(buttons, { card = false } = {}) {
    const waiting = [...buttons].filter((button) => button.getAttribute('data-key') !== 'home'
      && (held.has(button) || button.getAttribute('aria-disabled') !== 'true'));
    const came = now();
    const appeared = { at: came, card };
    for (const button of waiting) {
      held.add(button);
      since.set(button, appeared);
      // `aria-disabled` and not `disabled`: the button keeps the focus and its look.
      if (button.getAttribute('aria-disabled') !== 'false') {
        marked.add(button);
        button.setAttribute('aria-disabled', 'true');
      }
      // For the sound of a button (`app/button-sound.js`): a tap that does not count is silent.
      button.setAttribute('data-settling', '');
    }
    const free = () => {
      const left = card ? Math.min(last + QUIET_MS, came + LATEST_MS) - now() : 0;
      if (left > 0) {
        setTimeout(free, left);
        return;
      }
      for (const button of waiting) {
        // It appeared again since: that wait frees it, not this one.
        if (since.get(button) !== appeared) continue;
        held.delete(button);
        if (marked.delete(button)) button.removeAttribute('aria-disabled');
        button.removeAttribute('data-settling');
      }
    };
    setTimeout(free, SETTLE_MS);
  }

  /** A finger on a button that still waits goes no further. @param {HTMLElement} node round the buttons */
  function guard(node) {
    node.addEventListener('click', (event) => {
      // A key that presses a button counts no clicks.
      if (!event.detail) return;
      const button = /** @type {Element} */ (event.target).closest?.('button');
      if (!button) return;
      if (!held.has(button) && !tooSoon(button, event.timeStamp)) return;
      event.stopPropagation();
      event.preventDefault();
    }, true);
  }

  return {
    wait,
    guard,
    takes,
    /**
     * A card has come. With the card itself, a tap that does not count yet goes
     * no further; without it, the buttons ask `takes`.
     *
     * @param {HTMLElement} [card]
     */
    come(card) {
      shown = now();
      open = false;
      card?.addEventListener('click', (event) => {
        if (takes(/** @type {MouseEvent} */ (event))) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
    },
  };
}
