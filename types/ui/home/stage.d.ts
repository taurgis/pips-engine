/**
 * What a game draws in the canvas. Only `resize`, `update` and `setCalm` are needed.
 *
 * @typedef {{
 *   resize: (room?: object|null, name?: object|null) => void,
 *   update: (dt: number) => void,
 *   setCalm: (calm: boolean) => void,
 *   lively?: boolean, settled?: boolean, lost?: boolean,
 *   setQuality?: (choice: string) => void,
 *   at?: (x: number, y: number) => string|null,
 *   act?: (key?: string) => void,
 *   redraw?: () => void, leave?: () => void, rest?: () => void, release?: () => void,
 * }} HomeView
 *
 * @typedef {Object} Mount where the canvas stands on this screen
 * @property {HTMLElement|null} [room] Pip's part, when `parent` is the whole screen
 * @property {Element|null} [name] where the name stands, for a picture that keeps it dark
 * @property {string} [quality] the chosen picture quality, `'auto'` without it
 * @property {(view: any) => void} [placed] told when the picture was laid out anew or moved
 */
/**
 * @param {(canvas: HTMLCanvasElement) => any} createView
 * @param {() => void} [onSettled] called once, when the figures have all come in
 * @param {Object} [options]
 * @param {boolean} [options.flat] the game has drawings of its own for where it cannot draw, now or any more: the
 *   element that holds the canvas then gets the class `is-flat`, a fault while drawing ends the canvas and not the
 *   game, and a page that was hidden is drawn again
 */
export function createStageHost(createView: (canvas: HTMLCanvasElement) => any, onSettled?: () => void, { flat }?: {
    flat?: boolean;
}): {
    /**
     * Put the canvas in `parent` and draw it from now on.
     *
     * @param {HTMLElement} parent already on the page
     * @param {(view: any) => void} setup says what to show
     * @param {Mount} [where]
     * @returns {HTMLCanvasElement | null}
     */
    mount(parent: HTMLElement, setup: (view: any) => void, where?: Mount): HTMLCanvasElement | null;
    /** The start screen is left: what its place made is freed. */
    leave: () => void;
    /** A level is up: the canvas, off the page, gives its buffers back. */
    rest: () => void;
    /** What the view holds only for these screens is given back. */
    release: () => void;
    /** A screen without pictures is up: nothing will come in here. */
    none: () => void;
    /** What is under a finger, as the view counts. @param {number} x @param {number} y */
    at: (x: number, y: number) => string;
    /** @param {string} [key] a guest or a treasure does something of its own; without it, Pip */
    act: (key?: string) => void;
    stop: () => void;
};
/**
 * What a game draws in the canvas. Only `resize`, `update` and `setCalm` are needed.
 */
export type HomeView = {
    resize: (room?: object | null, name?: object | null) => void;
    update: (dt: number) => void;
    setCalm: (calm: boolean) => void;
    lively?: boolean;
    settled?: boolean;
    lost?: boolean;
    setQuality?: (choice: string) => void;
    at?: (x: number, y: number) => string | null;
    act?: (key?: string) => void;
    redraw?: () => void;
    leave?: () => void;
    rest?: () => void;
    release?: () => void;
};
/**
 * where the canvas stands on this screen
 */
export type Mount = {
    /**
     * Pip's part, when `parent` is the whole screen
     */
    room?: HTMLElement | null;
    /**
     * where the name stands, for a picture that keeps it dark
     */
    name?: Element | null;
    /**
     * the chosen picture quality, `'auto'` without it
     */
    quality?: string;
    /**
     * told when the picture was laid out anew or moved
     */
    placed?: (view: any) => void;
};
