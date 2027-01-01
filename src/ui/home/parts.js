/**
 * @file The parts of a start screen, the same in the Pip games: the top row
 * (the language, then sound and settings), the name, Play and the small buttons
 * to other screens. A game puts them on the page with what is its own.
 */

import { getLocale, registerMessages, t } from '../../i18n/index.js';
import { LOCALES } from '../../i18n/locale-list.js';
import { el } from '../base/dom.js';
import { fullscreenButton } from '../base/fullscreen.js';
import { icon } from '../base/icons.js';
import messages from './messages.js';

registerMessages('home', messages);

/** The line under the word on Play: where it leads. @param {...Node} nodes */
export const playLine = (...nodes) => el('span', { class: 'home-play-level' }, nodes);

/**
 * The large Play button.
 *
 * @param {Object} look
 * @param {() => void} look.onClick
 * @param {Node} [look.sign] the drawing before the words, the arrow of Play without it
 * @param {Node|null} [look.words] what stands under the word Play, as `playLine` makes it
 * @param {Node|null} [look.aside] a picture after the words
 */
export function playButton({ onClick, sign = icon('play', 'home'), words = null, aside = null }) {
  const text = el('span', { class: 'home-play-text' }, [el('span', { text: t('home.play') }), ...(words ? [words] : [])]);
  return el('button', { class: 'btn btn--primary home-play', 'data-key': 'play', onClick }, [sign, text, ...(aside ? [aside] : [])]);
}

/**
 * A small button to another screen.
 *
 * @param {string} name its `data-key`, and the end of its class
 * @param {Node} sign
 * @param {string} words already looked up
 * @param {() => void} onClick
 * @param {{ kind?: string }} [options] what the class is called: `home-place home-place--<name>`
 */
export function placeButton(name, sign, words, onClick, { kind = 'place' } = {}) {
  return el('button', { class: `btn home-${kind} home-${kind}--${name}`, 'data-key': name, onClick }, [sign, el('span', { text: words })]);
}

/** The language in its own name, so that it is found by someone who reads no other. @param {() => void} onClick */
export function languageButton(onClick) {
  const language = LOCALES.find((locale) => locale.id === getLocale())?.name ?? '';
  return el('button', {
    class: 'btn home-lang', 'data-key': 'language', 'aria-label': `${t('home.language')}: ${language}`, onClick: () => onClick(),
  }, [icon('globe', 'home'), el('span', { class: 'home-lang-name', text: language })]);
}

/**
 * The sound switch. Until it is answered, it asks about sound.
 *
 * @param {Object} callbacks
 * @param {() => { muted: boolean, soundChosen: boolean }} callbacks.getState
 * @param {(muted: boolean) => void} callbacks.onSound
 * @param {(name: string) => void} [callbacks.onSfx]
 * @param {{ hello?: boolean }} [options] without `hello` no click is played when the sound comes on
 * @returns {{ node: HTMLElement, sync: () => void }} `sync` shows the save as it is now
 */
export function soundButton(callbacks, { hello = true } = {}) {
  const node = el('button', { class: 'btn home-sound', 'data-key': 'sound' });
  function sync() {
    const { muted, soundChosen } = callbacks.getState();
    const asking = !soundChosen;
    node.className = asking ? 'btn home-sound is-asking' : 'btn home-sound';
    if (asking) {
      node.removeAttribute('aria-pressed');
      node.removeAttribute('aria-label');
      node.replaceChildren(icon('soundOn', 'home'), el('span', { text: t('home.askSound') }));
    } else {
      // A switch keeps its name; the drawing and `aria-pressed` show how it stands.
      node.setAttribute('aria-pressed', String(!muted));
      node.setAttribute('aria-label', t('home.soundOn'));
      node.replaceChildren(icon(muted ? 'soundOff' : 'soundOn', 'home'));
    }
  }
  node.addEventListener('click', () => {
    const { muted, soundChosen } = callbacks.getState();
    // A tap on the question is a yes.
    const silent = soundChosen ? !muted : false;
    callbacks.onSound(silent);
    // A hello, so that the child hears that it works.
    if (!silent && hello) callbacks.onSfx?.('button');
    sync();
  });
  sync();
  return { node, sync };
}

/** @param {() => void} onClick */
export function settingsButton(onClick) {
  return el('button', {
    class: 'btn home-settings', 'data-key': 'settings', 'aria-label': t('home.settings'), onClick: () => onClick(),
  }, [icon('settings', 'home')]);
}

/**
 * The top row: the language at the start, sound and settings at the end. Where the
 * browser offers the whole screen, its button stands before them, so that those
 * two stay in their corner.
 */
export function topRow(language, sound, settings) {
  const full = fullscreenButton();
  return el('div', { class: 'home-top' }, [language, el('div', { class: 'home-tools' }, [...(full ? [full] : []), sound, settings])]);
}

/**
 * The name of the game.
 *
 * @param {Object} look
 * @param {Node} look.mark the drawn name
 * @param {string|null} [look.words] the name in letters, for a screen reader, when the drawing is not named itself
 * @param {string|null} [look.dir] the direction of the drawing, whatever the language reads
 */
export function titleOf({ mark, words = null, dir = 'ltr' }) {
  return el('h1', { class: 'home-title', ...(dir ? { dir } : {}) }, [
    ...(words ? [el('span', { class: 'brand-words', text: words })] : []),
    mark,
  ]);
}
