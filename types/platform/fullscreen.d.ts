/**
 * @param {Object} [platform] the browser, or stand-ins in a test
 * @returns {{ offered(): boolean, filled(): boolean, on(): boolean, toggle(): Promise<void>,
 *             onChange(listener: () => void): () => void }} `filled` says that the screen is
 *   full by other means than this (an installed app, or the browser's own full screen);
 *   `on` that this put it there, or anything else on the page did
 */
export function createFullscreen({ win, doc, nav, }?: any): {
    offered(): boolean;
    filled(): boolean;
    on(): boolean;
    toggle(): Promise<void>;
    onChange(listener: () => void): () => void;
};
