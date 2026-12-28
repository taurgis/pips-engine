/** "Extra clear": the game's own switch or the system's wish for more contrast (Safari 14.1 and later). */

const query = () => (typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-contrast: more)') : null);

/** The device's own wish for more contrast, which the game follows whatever the switch says. */
export const deviceWantsContrast = () => Boolean(query()?.matches);

/** @param {boolean|undefined} chosen the game's own switch @returns {boolean} whether the picture is extra clear now */
export const isExtraClear = (chosen) => Boolean(chosen || deviceWantsContrast());

/** @param {() => void} listener called when the system setting changes */
export function onSystemContrast(listener) {
  query()?.addEventListener('change', listener);
}
