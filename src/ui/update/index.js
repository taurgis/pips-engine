/**
 * @file The bar that says a new version waits, with the button that takes it. It
 * floats over the screen, so nothing under it moves. A game imports `update.css`
 * itself.
 */

import { registerMessages, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import messages from './messages.js';

registerMessages('update', messages);

/**
 * @param {{ onUpdate: () => void }} actions `onUpdate` loads the new version
 * @returns {HTMLDivElement} the bar; put it on the screen that may offer the update
 */
export function updateBanner({ onUpdate }) {
  const button = el('button', { class: 'update-button', 'data-key': 'update', text: t('update.reload') });
  const bar = el('div', { class: 'update-banner update-banner--screen', role: 'status' }, [
    icon('spark', 'update'),
    el('span', { text: t('update.available') }),
    button,
  ]);
  button.addEventListener('click', () => {
    if (button.disabled) return; // a double tap must not load twice
    button.disabled = true;
    bar.hidden = true;
    onUpdate();
  });
  return bar;
}
