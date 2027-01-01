/**
 * @file The settings a child may change, in the order of Pip's Pocket Forts:
 * sound and voice, playing comfortably, language, and the way to the grown-ups
 * corner. Nothing here changes a rule or sends data.
 */

import { getLocale, registerMessages, t } from '../../i18n/index.js';
import { LOCALES } from '../../i18n/locale-list.js';
import { el } from '../base/dom.js';
import fullscreenMessages from '../base/fullscreen-messages.js';
import { icon } from '../base/icons.js';
import { endonym } from './language.js';
import { button, switchRow, toggle } from './parts.js';
import { childSwitches } from './switches.js';

registerMessages('fullscreen', fullscreenMessages);

/**
 * A row that leads to another page.
 *
 * @param {{ key: string, drawing: import('../base/icons.js').IconName, label: Node[], onClick(): void,
 *           className?: string, arrow?: boolean }} options
 */
function row({ key, drawing, label, onClick, className = '', arrow = true }) {
  return button({
    key,
    className: `settings-row ${className}`.trim(),
    'aria-haspopup': 'true',
    onClick,
    children: [
      icon(drawing, 'settings'),
      el('span', { class: 'settings-row-label' }, label),
      ...(arrow ? [icon('chevronNext', 'settings', 'settings-arrow')] : []),
    ],
  });
}

/**
 * The whole screen, where it is offered. It is not saved: a browser goes full
 * screen for a tap only, so it cannot be put back at the next visit. On an iPad a
 * line says instead how the whole screen is had there.
 *
 * @param {ReturnType<typeof import('../../platform/fullscreen.js').createFullscreen>} [full]
 */
function fullscreenRow(full) {
  if (full?.fromHomeScreen()) return [el('p', { class: 'settings-help', text: t('fullscreen.homeScreen') })];
  if (!full?.offered() || full.filled()) return [];
  const on = full.on();
  return [switchRow({
    key: 'fullscreen', drawing: 'fullscreen', label: t('fullscreen.name'), on,
    state: t(on ? 'settings.on' : 'settings.off'), onToggle: () => full.toggle(),
  })];
}

const group = (name, title, children) => el('section', { class: `settings-group settings-group--${name}` }, [
  el('h3', { text: title }),
  ...children,
]);

/**
 * @param {{ save(): Object, change(patch: Object): void, hasVoice(): boolean,
 *           moreSwitches?(): import('./switches.js').Switch[], progress?: () => unknown,
 *           fullscreen?: ReturnType<typeof import('../../platform/fullscreen.js').createFullscreen>,
 *           openVolume(): void, openLanguages(): void, openGrownups(): void }} screen
 * @returns {HTMLElement[]}
 */
export function childView(screen) {
  const current = LOCALES.find((locale) => locale.id === getLocale());
  const switches = childSwitches(screen);
  const tile = (name) => toggle(switches[name]);
  const read = tile('readAloud');
  const voice = screen.hasVoice();
  if (!voice) read.setAttribute('aria-describedby', 'settings-no-voice');

  return [
    group('sound', t('settings.soundGroup'), [
      el('div', { class: 'settings-grid' }, [
        tile('sound'),
        read,
      ]),
      ...(voice ? [] : [el('p', { class: 'settings-help', id: 'settings-no-voice', text: t('settings.noVoice') })]),
      row({ key: 'volume', drawing: 'sliders', label: [el('span', { text: t('settings.volume') })], onClick: screen.openVolume }),
    ]),
    group('comfort', t('settings.comfortGroup'), [
      el('div', { class: 'settings-grid' }, [tile('calm'), tile('leftHanded')]),
      ...(screen.moreSwitches?.() ?? []).map((more) => switchRow(more)),
      ...fullscreenRow(screen.fullscreen),
    ]),
    row({
      key: 'language',
      drawing: 'globe',
      label: [el('small', { text: t('settings.language') }), endonym(current, '')],
      onClick: screen.openLanguages,
    }),
    row({
      key: 'grownups',
      drawing: 'lock',
      className: 'settings-grownups',
      arrow: false,
      // The child may know that a grown-up can see how it is going, so the button says it.
      label: [el('span', { text: t('base.grownups') }), el('small', { text: t(screen.progress ? 'parents.cornerHint' : 'settings.cornerHint') })],
      onClick: screen.openGrownups,
    }),
  ];
}
