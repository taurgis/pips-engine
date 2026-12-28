/** @file Coming back after the browser took the WebGL context away, and what is shown when the picture cannot be drawn. */

import { showNotice } from '../ui/base/notice.js';

const PATIENCE_MS = 4000;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {Object} hooks
 * @param {() => void} hooks.onLost
 * @param {() => void} hooks.onRestored
 * @param {(key: string, more?: any) => HTMLElement} [hooks.notice] the game's own `showNotice`
 * @param {(detail: string) => Object} [hooks.refused] what the notice gets when
 *   a shader is refused (`paintfailed` on the canvas, with a line for a grown-up
 *   in its detail). By default that line, and a button that closes it: part of
 *   the board may be missing and the game still be playable
 */
export function watchContext(canvas, {
  onLost, onRestored, notice: show = showNotice, refused = (detail) => ({ detail, closable: true }),
}) {
  let timer = 0;
  let notice = null;

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault(); // without this the browser never gives the context back
    onLost();
    timer = window.setTimeout(() => {
      notice = show('base.contextLost');
    }, PATIENCE_MS);
  });
  canvas.addEventListener('paintfailed', (event) => {
    show('draw.failed', refused(/** @type {CustomEvent} */ (event).detail));
  });
  canvas.addEventListener('webglcontextrestored', () => {
    window.clearTimeout(timer);
    notice?.remove();
    notice = null;
    onRestored();
  });
}
