/**
 * @file What the two lasting rewards look like, instead of the ordinary card. A
 * finished part of ten: a calm card on which its guest comes to live with the
 * others, with two ways on of the same size and colour. The last part to be
 * finished ends the journey: everybody is there, and the ways are home and the
 * map. A treasure: the ordinary card with the treasure and what the child did.
 * Null gives the ordinary card. The game imports its own style sheet with it.
 */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createAdded, createMoreTime, createRest, createText } from './rest.js';

/** @typedef {import('./card.js').Card} Card */

/**
 * One of two ways on that look alike.
 *
 * @param {string} key @param {any} art an icon's name, or a drawing
 * @param {string} text @param {() => void} onClick @param {string} [wordClass]
 */
export const createWay = (key, art, text, onClick, wordClass = 'play-word') => el('button', { class: 'btn play-way', 'data-key': key, onClick }, [
  typeof art === 'string' ? icon(art, 'play') : art, el('span', { ...(wordClass ? { class: wordClass } : {}), text }),
]);

/**
 * What a game says and draws on its cards of a lasting reward.
 *
 * @typedef {Object} PartEndLook
 * @property {(result: any, words: any) => Card} card the game's ordinary card
 * @property {(feat: any) => { title: string, line: string, picture: Element }} treasure what a treasure says and shows
 * @property {(part: number, end: boolean) => { title: string, line: string }} part what a finished part says; `end`: the journey is done
 * @property {() => { done: string, on: string }} ways the words of the two ways on
 * @property {string} [pictureClass] where the game draws the guest
 * @property {string} [lastKey] `data-key` of the way to the map after the last part
 * @property {(end: boolean, rest: 'limit'|'break'|null) => string} [classOf] what the card of a part adds to its classes
 * @property {string} [lineClass] on Pip's line
 * @property {string} [wordClass] on the words of a way, none with ''
 * @property {((callbacks: any) => Node)|null} [ends] more ways on after the last level
 * @property {() => void} [onChange] the card holds other things now
 */

/**
 * @param {any} result
 * @param {any} words of the ordinary card
 * @param {any} callbacks the game's, with `showPart(picture, part, end)`, which draws the guest and gives a way to stop
 * @param {PartEndLook} look
 * @returns {Card | null}
 */
export function createPartEnd(result, words, callbacks, look) {
  const { earned } = result;
  if (earned && 'part' in earned) return callbacks.showPart ? partCard(result, earned.part, callbacks, look) : null;
  if (earned && 'feat' in earned) return treasureCard(result, earned.feat, words, look);
  return null;
}

/** @returns {Card} */
function treasureCard(result, feat, words, { card, treasure }) {
  // With the day used up the card stays low: the treasure waits where it is kept.
  if (result.rest === 'limit') return card(result, words);
  const { title, line, picture } = treasure(feat);
  return Object.assign(card(result, { title, line, picture }), { say: line });
}

/** @returns {Card} */
function partCard(result, part, callbacks, look) {
  const {
    part: said, ways, pictureClass = 'play-picture', lastKey = 'map',
    classOf = (/** @type {boolean} */ _end, /** @type {string|null} */ rest) => (rest === 'break' ? ' play-card--break' : ''),
    lineClass = '', wordClass = 'play-word', ends = null, onChange = () => {},
  } = look;
  // Nothing is left to solve.
  const end = result.last;
  const { title, line } = said(part, end);
  const picture = el('div', { class: pictureClass, 'aria-hidden': 'true' });

  /** What stands under the line. It changes when a grown-up adds time. */
  function content(rest, added) {
    const tired = rest === 'limit';
    const nodes = /** @type {Node[]} */ ([]);
    if (rest) nodes.push(createRest(rest, callbacks));
    else if (added) nodes.push(createAdded());
    const home = createWay('home', 'home', tired ? t('play.home') : ways().done, () => callbacks.onHome(), wordClass);
    // Done for now comes first in reading order; neither is made to look like the thing to do.
    const on = tired ? null : createWay(end ? lastKey : 'next', end ? 'globe' : 'next', end ? t('play.map') : ways().on,
      () => (end ? callbacks.onMap() : callbacks.onNext()), wordClass);
    nodes.push(el('div', { class: 'play-ways' }, on ? [home, on] : [home]));
    if (tired) nodes.push(createMoreTime(() => callbacks.onMoreTime(goOn)));
    if (end && !tired && ends) nodes.push(ends(callbacks));
    return { nodes, primary: on ?? home };
  }

  let shown = content(result.rest, false);
  const node = el('div', { class: `card play-card play-card--part${classOf(end, result.rest)}`, role: 'dialog', 'aria-label': title }, [
    el('h2', { text: title }), picture, createText(line, callbacks, [], lineClass), ...shown.nodes,
  ]);

  let stop = null;
  let gone = false;
  const made = {
    node,
    primary: shown.primary,
    say: `${title} ${line}`,
    // Pip waves the newcomer in, and cheers at the end of the journey.
    mood: end ? 'cheer' : 'wave',
    dispose() {
      gone = true;
      stop?.();
      stop = null;
    },
  };

  // The picture needs its place on the page first.
  queueMicrotask(() => {
    if (!gone) stop = callbacks.showPart(picture, part, end);
  });

  /** The same card with the way on back. */
  function goOn() {
    for (const old of shown.nodes) /** @type {ChildNode} */ (old).remove();
    shown = content(null, true);
    node.append(...shown.nodes);
    made.primary = shown.primary;
    shown.primary.focus();
    onChange();
  }

  return made;
}
