/**
 * @param {Object} options
 * @param {HTMLElement} [options.parent] the body of the page
 * @param {readonly [string, string]} options.colours the wave, and the foam that goes before it
 * @param {() => boolean} [options.calm]
 * @param {(run: () => void, ms: number) => void} [options.later] for tests
 * @param {(run: () => void) => void} [options.frame] for tests
 */
export function createPassage({ parent, colours: [wave, foam], calm, later, frame, }: {
    parent?: HTMLElement;
    colours: readonly [string, string];
    calm?: () => boolean;
    later?: (run: () => void, ms: number) => void;
    frame?: (run: () => void) => void;
}): {
    /** A wave is on the screen. */
    readonly busy: boolean;
    /**
     * @param {() => void} swap makes the next screen, behind the wave
     * @returns {boolean} false: a wave is on its way already, and this is not done
     */
    go(swap: () => void): boolean;
    /** The child went elsewhere: the screen is free and the swap is not done. */
    drop(): void;
    dispose(): void;
};
export namespace WAVE {
    let cover: number;
    let leave: number;
}
export namespace FADE {
    let cover_1: number;
    export { cover_1 as cover };
    let leave_1: number;
    export { leave_1 as leave };
}
