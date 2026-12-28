/** @param {Parameters<typeof childSwitches>[0] & { extraClear?: boolean }} screen `extraClear`: the game has it */
export function accessPart(screen: Parameters<typeof childSwitches>[0] & {
    extraClear?: boolean;
}): (HTMLParagraphElement | HTMLButtonElement)[];
import { childSwitches } from './switches.js';
