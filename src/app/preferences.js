/** @file Apply the saved choices to the page, the sound and the board. */

import { detectLocale, setLocale, t } from '../i18n/index.js';
import { applyCalm, isCalm } from '../ui/base/calm.js';
import { isExtraClear } from '../ui/base/contrast.js';

/**
 * @param {any} save
 * @param {any} previous the save these parts got last, null at the start
 * @param {Object} parts
 * @param {{ setVolumes(mix: any): void, setMuted(muted: boolean): void }} parts.audio
 * @param {any} parts.board null until it is made, after the start screen is drawn
 * @param {Object} [options]
 * @param {string} [options.about] message key of what the page says about the
 *   game (`<meta name="description">`), for a game that says it in the language
 *   on screen
 */
export function applyPreferences(save, previous, { audio, board }, { about } = {}) {
  setLocale(save.localeChosen ? save.locale : detectLocale());
  // The title is the game's name in every language; what it says about itself is not.
  if (about) document.querySelector?.('meta[name="description"]')?.setAttribute('content', t(about));
  applyCalm(save.calm);
  document.documentElement.classList.toggle('left-handed', Boolean(save.leftHanded));
  audio.setVolumes(save.mix);
  audio.setMuted(save.muted);
  if (board) applyToBoard(save, board, previous);
}

/**
 * The choices the board needs; also for one that is made after they were applied.
 *
 * @param {any} save
 * @param {{ setCalm(calm: boolean): void, setExtraClear(on: boolean): void, setQuality(quality: any): void }} board
 * @param {any} [previous] the save this board got last, none for a new one
 */
export function applyToBoard(save, board, previous = null) {
  board.setCalm(isCalm());
  board.setExtraClear(isExtraClear(save.extraClear));
  // Only a change is passed on: setting 'auto' again would undo a step down. At
  // the start the engine has picked a quality itself, which is what 'auto' means.
  if (save.quality !== (previous?.quality ?? 'auto')) board.setQuality(save.quality);
}
