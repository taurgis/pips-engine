/**
 * @param {{ part(): string, showPart(id: string, focus?: boolean): void, note(): string,
 *           [more: string]: any }} screen and what the open part asks for
 * @returns {HTMLElement[]}
 */
export function grownupsView(screen: {
    part(): string;
    showPart(id: string, focus?: boolean): void;
    note(): string;
    [more: string]: any;
}): HTMLElement[];
/**
 * In the order of Pocket Forts. `about` has a name of its own: there is no support link.
 * Each view takes what it needs from the screen.
 * @type {{ id: string, drawing: import('../base/icons.js').IconName, title: string,
 *          view(screen: any): HTMLElement[], needs?: string }[]}
 */
export const PARTS: {
    id: string;
    drawing: import("../base/icons.js").IconName;
    title: string;
    view(screen: any): HTMLElement[];
    needs?: string;
}[];
export function partsOf(screen: any): {
    id: string;
    drawing: import("../base/icons.js").IconName;
    title: string;
    view(screen: any): HTMLElement[];
    needs?: string;
}[];
