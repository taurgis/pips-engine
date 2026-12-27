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
 * Words of a game's own in a set of shared texts: what it gives takes the place of
 * the shared text, or comes beside it. The rest stays.
 *
 * @param {string} namespace registered before
 * @param {Record<string, object>} byLocale only the texts that differ
 */
export function changeMessages(namespace: string, byLocale: Record<string, object>): void;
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
