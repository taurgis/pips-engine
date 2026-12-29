/**
 * @file Says when a card goes on below the screen: it sets `data-more` while
 * there is something left to scroll to, and `more-below.css` draws the sign. A
 * card that ends between two rows looks finished, and a phone shows no scroll
 * bar until a finger is already moving.
 */

/** Less than this is a border or a rounding, not something to read. */
const SLACK = 8;

/**
 * @param {HTMLElement} card the one that scrolls
 * @param {Element|null} [content] what it holds, when that is one element whose size changes with the page on it
 * @param {any} [win]
 * @returns {() => void} stop watching
 */
export function watchMore(card, content = null, win = globalThis.window) {
  let frame = 0;
  let sizes = null;
  const mark = () => {
    frame = 0;
    card.toggleAttribute?.('data-more', card.scrollHeight - card.clientHeight - card.scrollTop > SLACK);
  };
  const look = () => {
    for (const element of [content, ...card.children]) if (element) sizes?.observe(element);
    mark();
  };
  // What a tap or a key puts in the card is there by the next frame.
  const soon = () => {
    if (!frame) frame = win?.requestAnimationFrame?.(look) ?? 0;
  };
  card.addEventListener('scroll', mark, { passive: true });
  for (const type of ['click', 'keyup']) card.addEventListener(type, soon, { passive: true });
  // Also after the phone has turned, another page or another language.
  if (win?.ResizeObserver) sizes = new win.ResizeObserver(mark);
  sizes?.observe(card);
  look();
  soon();
  return () => {
    sizes?.disconnect();
    if (frame) win?.cancelAnimationFrame?.(frame);
    card.removeEventListener?.('scroll', mark);
    for (const type of ['click', 'keyup']) card.removeEventListener?.(type, soon);
  };
}
