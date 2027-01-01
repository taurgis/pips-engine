/**
 * @file The button for the whole screen. It is only there where the browser offers
 * that in a tab, and it keeps itself in step, also when the screen is left by the
 * browser's own way out (Escape, Back, a swipe down on an iPad).
 */

import { registerMessages, t } from '../../i18n/index.js';
import { createFullscreen } from '../../platform/fullscreen.js';
import { el } from './dom.js';
import messages from './fullscreen-messages.js';
import { icon } from './icons.js';

registerMessages('fullscreen', messages);

/** What is listened to already: one listener for all the buttons that are ever drawn. */
const watched = new WeakSet();

/** A switch keeps its name; the drawing and `aria-pressed` show how it stands. */
function show(node, screen, style) {
  const on = screen.on();
  node.setAttribute('aria-pressed', String(on));
  node.replaceChildren(icon(on ? 'fullscreenExit' : 'fullscreen', style));
  // With the screen full already, by the browser itself, there is nothing to offer.
  node.style.display = screen.filled() ? 'none' : '';
}

/**
 * @param {Object} [options]
 * @param {string} [options.className]
 * @param {string} [options.style] whose icon style sheet draws it, as `icon` takes it
 * @param {ReturnType<typeof createFullscreen>} [options.screen] a stand-in in a test
 * @param {Document} [options.doc]
 * @returns {HTMLElement|null} nothing where there is no full screen to be had
 */
export function fullscreenButton({
  className = 'btn home-fullscreen', style = 'home', screen = createFullscreen(), doc = globalThis.document,
} = {}) {
  if (!screen.offered()) return null;
  if (!watched.has(doc)) {
    watched.add(doc);
    screen.onChange(() => {
      for (const node of doc.querySelectorAll('[data-fullscreen]')) show(node, screen, node.getAttribute('data-fullscreen'));
    });
  }
  const node = el('button', {
    class: className, 'data-key': 'fullscreen', 'data-fullscreen': style,
    'aria-label': t('fullscreen.name'), onClick: () => screen.toggle(),
  });
  show(node, screen, style);
  return node;
}
