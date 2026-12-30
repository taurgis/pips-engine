/**
 * @file The grown-ups corner, in the five parts of Pip's Pocket Forts, one open
 * at a time: play time, the game, saves, accessibility and about. On a wide
 * screen the parts stand at the left, else above the open one. `index.js` shows
 * the corner only after the sum in words.
 */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { aboutPart } from './corner-about.js';
import { accessPart } from './corner-access.js';
import { gamePart } from './corner-game.js';
import { progressDetail, progressPart } from './corner-progress.js';
import { savesPart } from './corner-saves.js';
import { timePart } from './corner-time.js';
import { button } from './parts.js';

/**
 * In the order of Pocket Forts. `about` has a name of its own: there is no support link.
 * Each view takes what it needs from the screen.
 * @type {{ id: string, drawing: import('../base/icons.js').IconName, title: string,
 *          view(screen: any): HTMLElement[], needs?: string }[]}
 */
export const PARTS = [
  // Only in a game that says how it is going.
  { id: 'progress', drawing: 'progress', title: 'parents.title', view: progressPart, needs: 'progress' },
  { id: 'time', drawing: 'clock', title: 'settings.time', view: timePart },
  { id: 'game', drawing: 'spark', title: 'settings.game', view: gamePart },
  { id: 'saves', drawing: 'save', title: 'settings.saves', view: savesPart },
  { id: 'access', drawing: 'person', title: 'settings.access', view: accessPart },
  { id: 'about', drawing: 'info', title: 'settings.about', view: aboutPart },
];

/** The parts this game has. @param {any} screen */
export const partsOf = (screen) => PARTS.filter(({ needs }) => !needs || screen[needs]);

/** Arrow keys walk the parts and open the one they reach, mirrored from right to left. */
function onKey(event, index, showPart, parts) {
  const forward = document.documentElement.getAttribute('dir') === 'rtl' ? -1 : 1;
  const step = {
    ArrowRight: forward, ArrowLeft: -forward, ArrowDown: 1, ArrowUp: -1, Home: -index, End: parts.length - 1 - index,
  }[event.key];
  if (step === undefined) return;
  event.preventDefault();
  showPart(parts[(index + step + parts.length) % parts.length].id, true);
}

function tabs(open, showPart, parts) {
  return el('div', { class: 'settings-tabs', role: 'tablist', 'aria-label': t('settings.sections') }, parts.map((part, index) => {
    const chosen = part.id === open;
    const tab = button({
      key: `tab-${part.id}`,
      className: 'btn--small settings-tab',
      role: 'tab',
      id: `settings-tab-${part.id}`,
      'aria-selected': String(chosen),
      tabindex: chosen ? '0' : '-1',
      onClick: () => showPart(part.id),
      children: [icon(part.drawing, 'settings'), el('span', { text: t(part.title) })],
    });
    tab.addEventListener('keydown', (event) => onKey(event, index, showPart, parts));
    return tab;
  }));
}

/**
 * @param {{ part(): string, showPart(id: string, focus?: boolean): void, note(): string,
 *           [more: string]: any }} screen and what the open part asks for
 * @returns {HTMLElement[]}
 */
export function grownupsView(screen) {
  const parts = partsOf(screen);
  const open = parts.find((part) => part.id === screen.part()) ?? parts[0];
  const note = screen.note();
  const detail = Boolean(screen.detail?.());
  return [el('div', { class: `settings-corner${detail ? ' is-detail' : ''}` }, [
    tabs(open.id, screen.showPart, parts),
    el('section', { class: `settings-part settings-part--${open.id}`, role: 'tabpanel', 'aria-labelledby': `settings-tab-${open.id}` }, [
      ...(note ? [el('p', { class: 'settings-status', role: 'status', text: t(`settings.${note}`) })] : []),
      ...(detail ? progressDetail(screen) : [el('h3', { text: t(open.title) }), ...open.view(screen)]),
    ]),
  ])];
}
