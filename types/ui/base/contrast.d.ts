/** @param {() => void} listener called when the system setting changes */
export function onSystemContrast(listener: () => void): void;
export function deviceWantsContrast(): boolean;
export function isExtraClear(chosen: boolean | undefined): boolean;
