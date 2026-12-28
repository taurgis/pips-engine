/**
 * @param {HTMLCanvasElement} canvas
 * @param {Object} hooks
 * @param {() => void} hooks.onLost
 * @param {() => void} hooks.onRestored
 * @param {(key: string, more?: any) => HTMLElement} [hooks.notice] the game's own `showNotice`
 * @param {(detail: string) => Object} [hooks.refused] what the notice gets when
 *   a shader is refused (`paintfailed` on the canvas, with a line for a grown-up
 *   in its detail). By default that line, and a button that closes it: part of
 *   the board may be missing and the game still be playable
 */
export function watchContext(canvas: HTMLCanvasElement, { onLost, onRestored, notice: show, refused, }: {
    onLost: () => void;
    onRestored: () => void;
    notice?: (key: string, more?: any) => HTMLElement;
    refused?: (detail: string) => any;
}): void;
