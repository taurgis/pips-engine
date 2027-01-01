/**
 * The large Play button.
 *
 * @param {Object} look
 * @param {() => void} look.onClick
 * @param {Node} [look.sign] the drawing before the words, the arrow of Play without it
 * @param {Node|null} [look.words] what stands under the word Play, as `playLine` makes it
 * @param {Node|null} [look.aside] a picture after the words
 */
export function playButton({ onClick, sign, words, aside }: {
    onClick: () => void;
    sign?: Node;
    words?: Node | null;
    aside?: Node | null;
}): HTMLButtonElement;
/**
 * A small button to another screen.
 *
 * @param {string} name its `data-key`, and the end of its class
 * @param {Node} sign
 * @param {string} words already looked up
 * @param {() => void} onClick
 * @param {{ kind?: string }} [options] what the class is called: `home-place home-place--<name>`
 */
export function placeButton(name: string, sign: Node, words: string, onClick: () => void, { kind }?: {
    kind?: string;
}): HTMLButtonElement;
/** The language in its own name, so that it is found by someone who reads no other. @param {() => void} onClick */
export function languageButton(onClick: () => void): HTMLButtonElement;
/**
 * The sound switch. Until it is answered, it asks about sound.
 *
 * @param {Object} callbacks
 * @param {() => { muted: boolean, soundChosen: boolean }} callbacks.getState
 * @param {(muted: boolean) => void} callbacks.onSound
 * @param {(name: string) => void} [callbacks.onSfx]
 * @param {{ hello?: boolean }} [options] without `hello` no click is played when the sound comes on
 * @returns {{ node: HTMLElement, sync: () => void }} `sync` shows the save as it is now
 */
export function soundButton(callbacks: {
    getState: () => {
        muted: boolean;
        soundChosen: boolean;
    };
    onSound: (muted: boolean) => void;
    onSfx?: (name: string) => void;
}, { hello }?: {
    hello?: boolean;
}): {
    node: HTMLElement;
    sync: () => void;
};
/** @param {() => void} onClick */
export function settingsButton(onClick: () => void): HTMLButtonElement;
/**
 * The top row: the language at the start, sound and settings at the end. Where the
 * browser offers the whole screen, its button stands before them, so that those
 * two stay in their corner.
 */
export function topRow(language: any, sound: any, settings: any): HTMLDivElement;
/**
 * The name of the game.
 *
 * @param {Object} look
 * @param {Node} look.mark the drawn name
 * @param {string|null} [look.words] the name in letters, for a screen reader, when the drawing is not named itself
 * @param {string|null} [look.dir] the direction of the drawing, whatever the language reads
 */
export function titleOf({ mark, words, dir }: {
    mark: Node;
    words?: string | null;
    dir?: string | null;
}): HTMLHeadingElement;
export function playLine(...nodes: Node[]): HTMLSpanElement;
