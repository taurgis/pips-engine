/**
 * Map one BCP 47 tag (e.g. `pt-PT`, `zh-CN`, `zh-Hant-TW`, `fr-BE`) to a
 * supported locale id, or null. All Chinese variants use Simplified Chinese
 * for now (no Traditional locale yet); Portuguese variants use `pt` (pt-BR wording).
 *
 * @param {string} tag
 * @returns {string|null}
 */
export function matchLocale(tag: string): string | null;
/**
 * @file Every UI language the game ships, in picker order. Dependency-free so
 * the save store, the i18n core and the picker can all share it.
 *
 * `name` is the endonym (the language in its own name and script, never a
 * flag); `english` is used for tests/docs. Order follows the common practice of
 * Latin-script endonyms alphabetically, then other scripts (Cyrillic, Arabic,
 * Devanagari, CJK), so a child always finds a language in the same spot.
 * See docs/research/languages.md.
 */
export const LOCALES: ({
    id: string;
    name: string;
    english: string;
    dir?: undefined;
} | {
    id: string;
    name: string;
    english: string;
    dir: string;
})[];
/** All supported locale ids. */
export const LOCALE_IDS: string[];
