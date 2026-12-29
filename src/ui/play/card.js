/**
 * @file The card after a solved level: low and quick, with one large Next, a small
 * Again and, when there is one, the other open level. A break or a used-up day
 * adds its words (`rest.js`). The game imports `card.css` with it, gives the words
 * as `play`, and says where its card differs.
 */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createAdded, createMoreTime, createRest, createText } from './rest.js';

/** @typedef {{ rest: 'limit'|'break'|null, last: boolean, other: number|null }} Result */
/** `title` is the heading, `line` what Pip says about this level, both already
 *  translated. `picture` stands between them.
 *  @typedef {{ title: string, line: string|null, picture?: Element|null }} Words */
/** `primary` takes the focus. `dispose` runs when the card goes. `say` and `mood`:
 *  what Pip says aloud with it, when that is not the line or the title.
 *  @typedef {{ node: HTMLElement, primary: HTMLElement, say?: string, mood?: any, dispose?(): void }} Card */

/**
 * @typedef {{ canReadAloud(): boolean, onReadAloud(text: string): void, onHome(): void, onMap(): void,
 *   onNext(): void, onAgain(): void, onOther(): void, onMoreTime(goOn: () => void): void }} CardCallbacks
 *   the game's callbacks that the buttons of a card call
 */

/**
 * Where a game's card differs. Every default is what most games do.
 *
 * @typedef {Object} CardLook
 * @property {string} [againKey] `data-key` of the small Again
 * @property {string} [lastKey] `data-key` of the way to the map after the last level
 * @property {(n: number) => Record<string, number>} [level] the placeholders of `play.level`
 * @property {string} [wordClass] on the words of a button, none with ''
 * @property {string} [smallClass] on Again and the other level
 * @property {string} [lineClass] on Pip's line
 * @property {boolean} [doneWithRest] "all done" also beside a break or added time
 * @property {(result: Result) => string} [classOf] the classes of the card
 * @property {string|null} [restClass] a class that goes when a grown-up adds time
 * @property {((callbacks: any) => Node)|null} [ends] more ways on after the last level
 * @property {() => void} [onChange] the card holds other things now
 */

/**
 * @param {Result} result
 * @param {Words} words
 * @param {CardCallbacks} callbacks
 * @param {CardLook} [look]
 * @returns {Card}
 */
export function createCard(result, words, callbacks, {
  againKey = 'again', lastKey = 'map', level = (n) => ({ n }), wordClass = 'play-word', smallClass = 'btn--small play-small',
  lineClass = '', doneWithRest = true,
  classOf = ({ rest }) => `card play-card${rest === 'break' ? ' play-card--break' : ''}`,
  restClass = null, ends = null, onChange = () => {},
} = {}) {
  const button = (key, art, text, onClick, extra) => el('button', {
    class: `btn ${extra}`, 'data-key': key, onClick,
  }, [icon(art, 'play'), el('span', { ...(wordClass ? { class: wordClass } : {}), text })]);

  /** What the card holds. It changes when a grown-up adds time. */
  function content(rest, added) {
    const tired = rest === 'limit';
    // A used-up day needs no cheer: "Pip is tired" says it, so that the card stays low.
    const nodes = /** @type {Node[]} */ (tired ? [] : [el('h2', { text: words.title })]);
    if (words.picture && !tired) nodes.push(words.picture);
    if (words.line && !tired) nodes.push(createText(words.line, callbacks, [], lineClass));
    if (rest) nodes.push(createRest(rest, callbacks));
    else if (added) nodes.push(createAdded());
    if (result.last && !tired && (doneWithRest || !(rest || added))) nodes.push(createText(t('play.allDone'), callbacks));

    // When the day is used up there is only the way home. After the last level
    // the way on leads to the map.
    let primary;
    if (tired) primary = button('home', 'home', t('play.home'), () => callbacks.onHome(), 'btn--primary play-main');
    else if (result.last) primary = button(lastKey, 'globe', t('play.map'), () => callbacks.onMap(), 'btn--primary play-main');
    else primary = button('next', 'next', t('play.next'), () => callbacks.onNext(), 'btn--primary play-main');
    const choices = [primary];
    if (!tired) {
      choices.unshift(button(againKey, 'again', t('play.again'), () => callbacks.onAgain(), smallClass));
      // Another level that is open: one that does not appeal never closes the game.
      if (!result.last && result.other !== null) {
        choices.push(button('other', 'chevronNext', t('play.level', level(result.other)), () => callbacks.onOther(), smallClass));
      }
    }
    nodes.push(el('div', { class: 'play-choices' }, choices));
    // The sum for grown-ups comes first; then the card goes on.
    if (tired) nodes.push(createMoreTime(() => callbacks.onMoreTime(goOn)));
    if (result.last && !tired && ends) nodes.push(ends(callbacks));
    return { nodes, primary };
  }

  let shown = content(result.rest, false);
  const node = el('div', {
    class: classOf(result), role: 'dialog', 'aria-label': result.rest === 'limit' ? t('play.tired') : words.title,
  }, shown.nodes);
  /** @type {Card} */
  const made = { node, primary: shown.primary };

  /** The same card with Next back. */
  function goOn() {
    for (const old of shown.nodes) /** @type {ChildNode} */ (old).remove();
    shown = content(null, true);
    node.append(...shown.nodes);
    if (restClass) node.classList.remove(restClass);
    node.setAttribute('aria-label', words.title);
    made.primary = shown.primary;
    shown.primary.focus();
    onChange();
  }

  return made;
}
