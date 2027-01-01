/**
 * @file The whole screen in a browser tab: whether it is offered here, and going in
 * and out. An installed game fills the screen by itself, and Safari on an iPhone
 * has no such thing for a page. An iPad has it, but is not offered it: Safari
 * leaves it at a drag downwards and moves the whole page along with the finger,
 * and a page cannot stop that. These games are all dragging.
 */

import { onIOS } from './install.js';

const IN_ITS_OWN_WINDOW = ['(display-mode: standalone)', '(display-mode: minimal-ui)'];
const FILLED = '(display-mode: fullscreen)';
/** Safari before 16.4 knows the names with `webkit` only. */
const CHANGES = ['fullscreenchange', 'webkitfullscreenchange'];

/**
 * @param {Object} [platform] the browser, or stand-ins in a test
 * @returns {{ offered(): boolean, fromHomeScreen(): boolean, filled(): boolean, on(): boolean,
 *             toggle(): Promise<void>, onChange(listener: () => void): () => void }} `fromHomeScreen`
 *   says that the whole screen is to be had here by putting the game on the home screen only (an
 *   iPad); `filled` that the screen is full by other means than this (an installed app, or the
 *   browser's own full screen); `on` that this put it there, or anything else on the page did
 */
export function createFullscreen({
  win = typeof window === 'undefined' ? undefined : window,
  doc = win?.document ?? globalThis.document,
  nav = win?.navigator,
} = {}) {
  const page = () => doc?.documentElement;
  const element = () => doc?.fullscreenElement ?? doc?.webkitFullscreenElement ?? null;
  const matches = (query) => Boolean(win?.matchMedia?.(query)?.matches);
  const ownWindow = () => nav?.standalone === true || IN_ITS_OWN_WINDOW.some(matches);

  /** The browser has it for this page, in a tab. */
  function possible() {
    if (!page() || ownWindow()) return false;
    const enter = page().requestFullscreen ?? page().webkitRequestFullscreen;
    return Boolean(enter) && Boolean(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled);
  }
  const dragLeaves = () => Boolean(nav) && onIOS(nav);

  return {
    offered: () => possible() && !dragLeaves(),
    fromHomeScreen: () => possible() && dragLeaves(),
    on: () => element() !== null,
    // A tab that went full screen through this matches the query too: that is not "filled".
    filled: () => element() === null && matches(FILLED),
    /** Call it from a tap: a browser goes full screen for nothing else. */
    async toggle() {
      try {
        if (element()) await (doc.exitFullscreen ?? doc.webkitExitFullscreen).call(doc);
        else if (page().requestFullscreen) await page().requestFullscreen({ navigationUI: 'hide' });
        else await page().webkitRequestFullscreen();
      } catch (error) {
        console.warn('The browser would not change the full screen', error);
      }
    },
    onChange(listener) {
      const filled = win?.matchMedia?.(FILLED);
      for (const name of CHANGES) doc?.addEventListener?.(name, listener);
      filled?.addEventListener?.('change', listener);
      return () => {
        for (const name of CHANGES) doc?.removeEventListener?.(name, listener);
        filled?.removeEventListener?.('change', listener);
      };
    },
  };
}
