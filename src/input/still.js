/**
 * @file Keeps a quick swipe over the board from moving the page. Also with
 * `touch-action: none` a swipe can set off a scroll that is not seen (Chromium
 * flings, though nothing scrolls), and the next tap, on a button too, is used up
 * to stop it. Only the move itself can say no to that. A zoomed page keeps its
 * gestures, or fingers on the board could not put it back.
 */

import { isZoomed } from '../platform/zoom.js';

/**
 * @param {HTMLElement} canvas
 * @param {{ letThrough?: (event: TouchEvent) => boolean }} [options] which moves the browser may still
 *   have: every one on a zoomed page, unless the game says otherwise
 * @returns {() => void} takes it off again
 */
export function keepStill(canvas, { letThrough = () => isZoomed(canvas.ownerDocument.defaultView) } = {}) {
  const still = (/** @type {TouchEvent} */ event) => {
    // Once the browser pinches or scrolls there is nothing left to stop, and asking is an error.
    if (event.cancelable !== false && !letThrough(event)) event.preventDefault();
  };
  canvas.addEventListener('touchmove', still, { passive: false });
  return () => canvas.removeEventListener('touchmove', still);
}
