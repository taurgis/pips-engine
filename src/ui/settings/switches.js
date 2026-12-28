/**
 * @file The switches of the accessibility part of the grown-ups corner. The first
 * four a child may change too, on the first settings page.
 */

import { t } from '../../i18n/index.js';
import { deviceIsCalm } from '../base/calm.js';
import { deviceWantsContrast } from '../base/contrast.js';

/**
 * A switch as the pages draw it. `key` names its button, `drawing` is a name of
 * `ui/base/icons.js` (a game adds its own with `addIcons`), `state` the word for
 * on or off, `help` what it does; `fixed` cannot be changed here.
 *
 * @typedef {{ key: string, drawing: import('../base/icons.js').IconName, label: string, on: boolean,
 *   state: string, fixed?: boolean, help?: string, onToggle(): void }} Switch
 */

/**
 * @param {{ save(): Object, change(patch: Object): void, hasVoice(): boolean }} screen
 * @returns {Record<'sound'|'readAloud'|'calm'|'leftHanded'|'extraClear', Switch>}
 */
export function childSwitches(screen) {
  const save = screen.save();
  /** @type {(key: string, drawing: import('../base/icons.js').IconName, on: boolean, patch: object,
   *          more?: { fixed?: boolean, state?: string, help?: string }) => any} */
  const make = (key, drawing, on, patch, { fixed = false, state, help = `settings.${key}Help` } = {}) => ({
    key, drawing, on, fixed, help: t(help), label: t(`settings.${key}`),
    state: t(state ?? (on ? 'settings.on' : 'settings.off')),
    onToggle: () => screen.change(patch),
  });
  const device = deviceIsCalm();
  const contrast = deviceWantsContrast();
  // Without a voice of its own for this language the device cannot read, whatever the switch says.
  const voice = screen.hasVoice();
  return {
    sound: make('sound', save.muted ? 'soundOff' : 'soundOn', !save.muted, { muted: !save.muted, soundChosen: true }),
    readAloud: make('readAloud', 'read', voice && save.readAloud, { readAloud: !save.readAloud },
      voice ? {} : { fixed: true, help: 'settings.noVoice' }),
    calm: make('calm', 'calm', device || Boolean(save.calm), { calm: !save.calm },
      device ? { fixed: true, state: 'settings.device' } : {}),
    leftHanded: make('leftHanded', 'leftHand', Boolean(save.leftHanded), { leftHanded: !save.leftHanded },
      { help: 'settings.leftHandHelp' }),
    extraClear: make('extraClear', 'extraClear', contrast || Boolean(save.extraClear), { extraClear: !save.extraClear },
      contrast ? { fixed: true, state: 'settings.device' } : {}),
  };
}
