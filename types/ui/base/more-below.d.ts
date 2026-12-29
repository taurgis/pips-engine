/**
 * @param {HTMLElement} card the one that scrolls
 * @param {Element|null} [content] what it holds, when that is one element whose size changes with the page on it
 * @param {any} [win]
 * @returns {() => void} stop watching
 */
export function watchMore(card: HTMLElement, content?: Element | null, win?: any): () => void;
