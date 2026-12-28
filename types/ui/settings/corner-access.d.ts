/**
 * @param {Parameters<typeof childSwitches>[0] & { extraClear?: boolean,
 *   moreSwitches?(): import('./switches.js').Switch[] }} screen `extraClear`: the game has it
 */
export function accessPart(screen: Parameters<typeof childSwitches>[0] & {
    extraClear?: boolean;
    moreSwitches?(): import("./switches.js").Switch[];
}): (HTMLButtonElement | HTMLParagraphElement)[];
import { childSwitches } from './switches.js';
