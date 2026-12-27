/** @typedef {string} IconName */
/**
 * A game's own drawings, on the same 24 by 24 field.
 *
 * @param {Record<string, string>} paths name and path of each
 */
export function addIcons(paths: Record<string, string>): void;
/**
 * @param {IconName} name
 * @param {string} screen whose style sheet draws it (`home`, `play`, a game's own): the classes
 *   are `<screen>-icon` and `<screen>-icon--<name>`
 * @param {string} [extra] class names
 */
export function icon(name: IconName, screen: string, extra?: string): SVGSVGElement;
export function iconMarkup(name: IconName): string;
export type IconName = string;
