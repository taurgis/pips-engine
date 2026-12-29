/**
 * A line, with a tap that reads it where the device can.
 *
 * @param {Line} line
 * @param {Reader} callbacks
 * @param {Node[]} [before] a drawing in front of the words
 * @param {string} [look] class names
 */
export function createText(line: Line, callbacks: Reader, before?: Node[], look?: string): HTMLButtonElement | HTMLParagraphElement;
/**
 * The drawing tells the two apart for a child who cannot read.
 *
 * @param {'limit'|'break'} rest
 * @param {Reader} callbacks
 */
export function createRest(rest: "limit" | "break", callbacks: Reader): HTMLButtonElement | HTMLParagraphElement;
/** After the sum: what the grown-up just did. */
export function createAdded(): HTMLParagraphElement;
/** @param {() => void} onClick asks the sum */
export function createMoreTime(onClick: () => void): HTMLButtonElement;
export function plain(text: string): {
    text: string;
    nodes: () => HTMLSpanElement[];
};
/**
 * A line of words. A game that draws something between them (Fireflies' lights)
 * gives the nodes itself; `text` is what is read aloud.
 */
export type Line = string | {
    text: string;
    nodes: () => Node[];
};
export type Reader = {
    canReadAloud(): boolean;
    onReadAloud(text: string): void;
};
