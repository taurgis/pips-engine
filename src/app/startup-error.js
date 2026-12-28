/** @file What a child and an adult see when the game cannot start. */

import { showNotice } from '../ui/base/notice.js';

/**
 * @param {unknown} error
 * @param {string} game its name, for the console
 * @param {(key: string) => unknown} [notice] the game's own `showNotice`
 */
export function showStartupError(error, game, notice = showNotice) {
  console.error(`${game} could not start`, error);
  document.getElementById('loading')?.classList.add('is-hidden');
  notice('base.startupError');
}
