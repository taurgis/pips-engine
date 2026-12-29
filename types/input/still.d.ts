/**
 * @param {HTMLElement} canvas
 * @param {{ letThrough?: (event: TouchEvent) => boolean }} [options] which moves the browser may still
 *   have: every one on a zoomed page, unless the game says otherwise
 * @returns {() => void} takes it off again
 */
export function keepStill(canvas: HTMLElement, { letThrough }?: {
    letThrough?: (event: TouchEvent) => boolean;
}): () => void;
