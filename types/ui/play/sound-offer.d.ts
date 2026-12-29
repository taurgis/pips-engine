/** A mood of Pip, as the game names them. @typedef {any} Mood */
/**
 * One for every bubble: put `node` in it, after the line.
 *
 * @param {{ canReadAloud(): boolean, readingSilenced?(): boolean, onReadAloud(text: string): void,
 *   onSoundOn?(): void, onPipSay?(text: string, mood: Mood): void }} callbacks
 * @param {() => number} [now] milliseconds, for the tests
 */
export function createSoundOffer(callbacks: {
    canReadAloud(): boolean;
    readingSilenced?(): boolean;
    onReadAloud(text: string): void;
    onSoundOn?(): void;
    onPipSay?(text: string, mood: Mood): void;
}, now?: () => number): {
    node: HTMLSpanElement;
    readonly open: boolean;
    /**
     * @param {string} line what the bubble says
     * @param {Mood} [mood]
     */
    tap(line: string, mood?: Mood): void;
    /**
     * Draw the offer as things are now. It goes with its line, and with the sound coming on.
     * @param {HTMLElement} bubble
     * @param {string} line
     * @returns {boolean} whether it stands there
     */
    show(bubble: HTMLElement, line: string): boolean;
};
/**
 * A mood of Pip, as the game names them.
 */
export type Mood = any;
