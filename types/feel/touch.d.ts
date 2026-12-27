/**
 * @param {Object} [options]
 * @param {HTMLElement} [options.parent] where the rings lie; the body of the page
 * @param {() => void} [options.sound] one very soft tick
 * @param {() => boolean} [options.calm]
 * @param {() => number} [options.now] ms
 */
export function createTouchMarks({ parent, sound, calm, now, }?: {
    parent?: HTMLElement;
    sound?: () => void;
    calm?: () => boolean;
    now?: () => number;
}): {
    /** @param {number} x @param {number} y in the window, as a pointer event says it */
    ring(x: number, y: number): void;
    tick(): void;
    dispose(): void;
};
/**
 * @file Every touch answers (GF3, docs/game-feel.md): a ring under the finger in
 * the same frame, and a soft tick. A game asks for the ring only where a touch has
 * no answer of its own, and for the tick where it has no sound of its own. The
 * ring is white with an ink line, so that it stands out without colour; in calm
 * motion it only fades. Three elements take turns (`touch.css`). The sound is the
 * game's own.
 */
/** Never more than about ten ticks a second. */
export const TICK_GAP_MS: 100;
