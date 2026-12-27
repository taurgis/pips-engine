/**
 * @param {object} hooks
 * @param {(held: boolean) => void} hooks.hold stop the game, or let it go on
 * @param {{ speak(text: string): unknown, canSpeak(): boolean, stop(): void }} [hooks.reader] says the sentence where the game reads aloud
 * @param {Window} [hooks.win]
 */
export function watchTurn({ hold, reader, win }: {
    hold: (held: boolean) => void;
    reader?: {
        speak(text: string): unknown;
        canSpeak(): boolean;
        stop(): void;
    };
    win?: Window;
}): void;
