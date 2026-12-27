/** A full-screen message with a Reload button, for when the game cannot go on as it should. */

import { t } from '../../i18n/index.js';
import './register.js';
import { el } from './dom.js';

/**
 * @param {string} key message key
 * @param {{ detail?: string, closable?: boolean, emblem?: () => Node }} [more] a small line for a grown-up who is
 *   asked what was wrong (not a text to translate), a button that takes the notice away, and the game's own drawing
 *   above the words
 * @returns {HTMLElement} the notice; remove it to take it away
 */
export function showNotice(key, { detail, closable = false, emblem } = {}) {
  const node = el('div', { class: 'notice', role: 'alert' }, [
    ...(emblem ? [emblem()] : []),
    el('p', { text: t(key) }),
    ...(detail ? [el('p', { class: 'notice-detail', text: detail, dir: 'ltr' })] : []),
    el('button', { class: 'btn', text: t('base.reload'), onClick: () => window.location.reload() }),
    ...(closable ? [el('button', { class: 'btn', text: t('base.close'), onClick: () => node.remove() })] : []),
  ]);
  document.body.appendChild(node);
  return node;
}
