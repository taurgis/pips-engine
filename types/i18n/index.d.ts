/** @param {string} id */
export function localeDir(id: string): string;
export function getLocale(): string;
/** Set the language, mirror it on `<html lang dir>` and tell the listeners. */
export function setLocale(next: any): string;
/**
 * The best supported language for this device, English when none matches.
 *
 * @param {{ languages?: readonly string[], language?: string }} [nav]
 */
export function detectLocale(nav?: {
    languages?: readonly string[];
    language?: string;
}): string;
/** @param {(locale: string) => void} listener @returns {() => void} unsubscribe */
export function onLocale(listener: (locale: string) => void): () => void;
/** @param {string} namespace @param {Record<string, object>} byLocale */
export function registerMessages(namespace: string, byLocale: Record<string, object>): void;
/**
 * Shared texts with a game's own words: what `own` gives takes the place of the
 * shared text, or comes beside it. The rest stays, and neither is changed. A
 * plural is one text. A game registers the result under the shared name.
 *
 * @param {Record<string, any>} shared
 * @param {Record<string, any>} own only the texts that differ
 * @returns {Record<string, any>}
 */
export function mergeMessages(shared: Record<string, any>, own: Record<string, any>): Record<string, any>;
/**
 * Translate `namespace.path.to.text`, filling `{name}` placeholders.
 *
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function t(key: string, vars?: Record<string, string | number>): string;
import { LOCALES } from './locale-list.js';
import { LOCALE_IDS } from './locale-list.js';
export { LOCALES, LOCALE_IDS };
