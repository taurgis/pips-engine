/** @file Accessibility: Extra clear where the game offers it, and the four switches the child has too, each with what it does. */

import { t } from '../../i18n/index.js';
import { help, switchRow } from './parts.js';
import { childSwitches } from './switches.js';

/** @param {Parameters<typeof childSwitches>[0] & { extraClear?: boolean }} screen `extraClear`: the game has it */
export function accessPart(screen) {
  const { sound, readAloud, calm, leftHanded, extraClear } = childSwitches(screen);
  // Above the line about the child's quick settings, which do not have it.
  const own = screen.extraClear ? [switchRow(extraClear)] : [];
  return [...own, help(t('settings.accessHelp')), ...[sound, readAloud, calm, leftHanded].map(switchRow)];
}
