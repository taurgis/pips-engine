/**
 * A button. `key` names it, so that the focus stays on it when the screen is
 * drawn again.
 *
 * @param {{ key: string, text?: string, onClick(event?: Event): void, className?: string,
 *           children?: (Node|string)[], [attribute: string]: any }} options
 */
export function button({ key, text, onClick, className, children, ...attributes }: {
    key: string;
    text?: string;
    onClick(event?: Event): void;
    className?: string;
    children?: (Node | string)[];
    [attribute: string]: any;
}): HTMLButtonElement;
/**
 * An on/off tile with a drawing: the word On or Off says the state, not only
 * the colour.
 *
 * @param {{ key: string, drawing: import('../base/icons.js').IconName, label: string, on: boolean, state: string,
 *           onToggle(): void, fixed?: boolean }} options `fixed` cannot be changed here
 */
export function toggle({ key, drawing, label, on, state, onToggle, fixed }: {
    key: string;
    drawing: import("../base/icons.js").IconName;
    label: string;
    on: boolean;
    state: string;
    onToggle(): void;
    fixed?: boolean;
}): HTMLButtonElement;
/**
 * A row of choices of which one is chosen.
 *
 * @param {{ key: string, label: string, value: string|number,
 *           options: { value: string|number, text: string }[],
 *           onPick(value: any): void, pairs?: boolean }} options `pairs` two to a row, for longer words
 */
export function choices({ key, label, value, options, onPick, pairs }: {
    key: string;
    label: string;
    value: string | number;
    options: {
        value: string | number;
        text: string;
    }[];
    onPick(value: any): void;
    pairs?: boolean;
}): HTMLDivElement;
/**
 * An on/off switch as a wide row: name, what it does, and On or Off.
 *
 * @param {Parameters<typeof toggle>[0] & { help?: string }} options without `help`, say what it
 *   does next to it
 */
export function switchRow({ key, drawing, label, on, state, onToggle, fixed, help: does }: Parameters<typeof toggle>[0] & {
    help?: string;
}): HTMLButtonElement;
export function subheading(text: any): HTMLHeadingElement;
export function help(text: any): HTMLParagraphElement;
