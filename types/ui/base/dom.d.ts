/** Small helpers to build screens without HTML strings. */
/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {Record<string, any>} [props] `class`, `text`, `onClick`; anything else is an attribute
 * @param {(Node|string)[]} [children]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Record<string, any>, children?: (Node | string)[]): HTMLElementTagNameMap[K];
/**
 * A line that is read aloud on a tap is named so only while the device can read
 * it: without a voice the name would promise what does not happen.
 *
 * @param {HTMLElement} node
 * @param {string|null} name
 */
export function nameToRead(node: HTMLElement, name: string | null): void;
