/**
 * @param {string} key message key
 * @param {{ detail?: string, closable?: boolean, emblem?: () => Node }} [more] a small line for a grown-up who is
 *   asked what was wrong (not a text to translate), a button that takes the notice away, and the game's own drawing
 *   above the words
 * @returns {HTMLElement} the notice; remove it to take it away
 */
export function showNotice(key: string, { detail, closable, emblem }?: {
    detail?: string;
    closable?: boolean;
    emblem?: () => Node;
}): HTMLElement;
