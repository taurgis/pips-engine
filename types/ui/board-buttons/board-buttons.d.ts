/**
 * One place that can be tapped now. `x` and `y` are the middle of the thing, in
 * CSS px of the window. `id` stays the same for as long as it is the same place,
 * so that the focus stays on it. `name` says where it is, what is there and what
 * it can do, and never gives away the solution.
 * @typedef {{ id: string, x: number, y: number, name: string, size?: number }} Stop
 */
/**
 * @typedef {Object} Options
 * @property {HTMLElement} root the buttons go first in it, before every other button of the page
 * @property {Element} surface where the fingers play: the canvas
 * @property {() => string} label the name of the group of buttons, such as "Board"
 * @property {(id: string) => void} press do what a tap on this place does
 * @property {(stop: Stop|null, fresh: boolean) => void} [ring] put the game's focus ring on a stop,
 *   null to take it away; `fresh` when the focus has just come there, false when the ring only
 *   comes back or moves
 * @property {() => boolean} [busy] something on the board still moves: a press waits for it
 * @property {() => void} [hurry] a press is waiting: the game may let what moves go by quicker
 *   (`feel/hurry.js`)
 * @property {(id: string) => string} [say] after a press, once the board rests: what happened,
 *   in one short sentence, or '' for nothing
 * @property {() => number} [now] milliseconds, for tests
 */
/** @param {Options} options */
export function createBoardButtons({ root, surface, label, press, ring, busy, hurry, say, now, }: Options): {
    update: (stops: Stop[]) => void;
    dispose(): void;
};
/**
 * One place that can be tapped now. `x` and `y` are the middle of the thing, in
 * CSS px of the window. `id` stays the same for as long as it is the same place,
 * so that the focus stays on it. `name` says where it is, what is there and what
 * it can do, and never gives away the solution.
 */
export type Stop = {
    id: string;
    x: number;
    y: number;
    name: string;
    size?: number;
};
export type Options = {
    /**
     * the buttons go first in it, before every other button of the page
     */
    root: HTMLElement;
    /**
     * where the fingers play: the canvas
     */
    surface: Element;
    /**
     * the name of the group of buttons, such as "Board"
     */
    label: () => string;
    /**
     * do what a tap on this place does
     */
    press: (id: string) => void;
    /**
     * put the game's focus ring on a stop,
     * null to take it away; `fresh` when the focus has just come there, false when the ring only
     * comes back or moves
     */
    ring?: (stop: Stop | null, fresh: boolean) => void;
    /**
     * something on the board still moves: a press waits for it
     */
    busy?: () => boolean;
    /**
     * a press is waiting: the game may let what moves go by quicker
     * (`feel/hurry.js`)
     */
    hurry?: () => void;
    /**
     * after a press, once the board rests: what happened,
     * in one short sentence, or '' for nothing
     */
    say?: (id: string) => string;
    /**
     * milliseconds, for tests
     */
    now?: () => number;
};
