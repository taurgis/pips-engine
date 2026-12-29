/**
 * @file Lines on a card that can be read aloud, and what a card says about
 * resting. A break is a nudge: a stretch and some water, and playing goes on. A
 * used-up day is "Pip is tired", with a grown-up's way to more time. The game
 * registers the words as `play` (`messages.js`).
 */

import { t } from '../../i18n/index.js';
import { EXTRA_MINUTES } from '../../platform/play-time.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import '../base/register.js';

/**
 * A line of words. A game that draws something between them (Fireflies' lights)
 * gives the nodes itself; `text` is what is read aloud.
 *
 * @typedef {string | { text: string, nodes: () => Node[] }} Line
 */

/** @typedef {{ canReadAloud(): boolean, onReadAloud(text: string): void }} Reader */

/** A plain text as a line with nodes. @param {string} text */
export const plain = (text) => ({ text, nodes: () => [el('span', { text })] });

/**
 * A line, with a tap that reads it where the device can.
 *
 * @param {Line} line
 * @param {Reader} callbacks
 * @param {Node[]} [before] a drawing in front of the words
 * @param {string} [look] class names
 */
export function createText(line, callbacks, before = [], look = '') {
  const said = typeof line === 'string' ? line : line.text;
  const words = typeof line === 'string'
    ? el('span', { class: 'play-line-text', text: line })
    : el('span', { class: 'play-line-text' }, line.nodes());
  const kind = `play-line ${look}`.trim();
  if (!callbacks.canReadAloud()) return el('p', { class: kind }, [...before, words]);
  return el('button', {
    class: `${kind} play-line--read`, 'data-key': 'read-aloud', title: t('play.readAloud'),
    onClick: () => callbacks.onReadAloud(said),
  }, [...before, words, icon('soundOn', 'play')]);
}

/**
 * The drawing tells the two apart for a child who cannot read.
 *
 * @param {'limit'|'break'} rest
 * @param {Reader} callbacks
 */
export function createRest(rest, callbacks) {
  const text = t(rest === 'limit' ? 'play.tired' : 'play.restBreak');
  return createText(text, callbacks, [icon(rest === 'limit' ? 'moon' : 'water', 'play')], `play-rest play-rest--${rest}`);
}

/** After the sum: what the grown-up just did. */
export function createAdded() {
  return el('p', { class: 'play-added', text: t('base.rest.added', { count: EXTRA_MINUTES }) });
}

/** @param {() => void} onClick asks the sum */
export function createMoreTime(onClick) {
  return el('button', { class: 'btn btn--small play-more', 'data-key': 'more-time', onClick }, [
    icon('lock', 'play'), el('span', { text: t('base.rest.more') }),
  ]);
}
