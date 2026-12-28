/**
 * @param {Parameters<typeof childSwitches>[0] & { extraClear?: boolean,
 *   moreSwitches?(): import('./switches.js').Switch[] }} screen `extraClear`: the game has it
 */
export function accessPart(screen: Parameters<typeof childSwitches>[0] & {
    extraClear?: boolean;
    moreSwitches?(): import("./switches.js").Switch[];
}): (HTMLParagraphElement | HTMLButtonElement)[];
import { childSwitches } from './switches.js';
