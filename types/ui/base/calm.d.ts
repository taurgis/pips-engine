/** @param {boolean} chosen the game's own switch @returns {boolean} whether motion is calm now */
export function applyCalm(chosen: boolean): boolean;
/** @param {() => void} listener called when the system setting changes */
export function onSystemCalm(listener: () => void): void;
export function deviceIsCalm(): boolean;
export function isCalm(): boolean;
