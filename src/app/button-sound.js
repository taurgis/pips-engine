/**
 * @file A tap on a button is answered with one soft sound, on every screen.
 *
 * Left out, so that no tap gives two: the buttons that have a sound of their own
 * (the game says which, by `data-key`), and the sum for grown-ups, which stays
 * quiet as a whole. With the sound off the game's audio plays nothing.
 */

/**
 * @param {Pick<Document, 'addEventListener'>} page
 * @param {() => void} onPress
 * @param {Object} options
 * @param {Iterable<string>} options.own `data-key`s of the buttons this leaves alone
 * @param {boolean} [options.settles] the game has a wait of its own for buttons
 *   that have just appeared (`aria-disabled`): a finger does not count on them
 *   yet. The wait of `ui/play/settle.js` is known without this.
 */
export function watchButtons(page, onPress, { own, settles = false }) {
  const quiet = new Set(own);
  // On the way down: before the button's own handler changes or removes anything.
  page.addEventListener('click', (event) => {
    const button = /** @type {Element | null} */ (event.target)?.closest?.('.btn');
    if (!button || /** @type {HTMLButtonElement} */ (button).disabled) return;
    // A key still counts then: its click has no count of taps.
    const waits = button.hasAttribute?.('data-settling') || (settles && button.getAttribute('aria-disabled') === 'true');
    if (waits && /** @type {MouseEvent} */ (event).detail) return;
    if (quiet.has(button.getAttribute('data-key')) || button.closest('.gate-card')) return;
    onPress();
  }, true);
}
