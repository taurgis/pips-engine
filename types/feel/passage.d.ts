/**
 * @param {Object} options
 * @param {HTMLElement} [options.parent] the body of the page
 * @param {readonly [string, string]} [options.colours] the wave, and the foam that goes before it
 * @param {Look} [options.look] the game's own passage, in place of the wave
 * @param {() => boolean} [options.calm]
 * @param {(run: () => void, ms: number) => void} [options.later] for tests
 * @param {(run: () => void) => void} [options.frame] for tests
 * @param {() => number} [options.now] in ms, for tests
 */
export function createPassage({ parent, colours, look, calm, later, frame, now, }: {
    parent?: HTMLElement;
    colours?: readonly [string, string];
    look?: Look;
    calm?: () => boolean;
    later?: (run: () => void, ms: number) => void;
    frame?: (run: () => void) => void;
    now?: () => number;
}): {
    /** A passage is on the screen. */
    readonly busy: boolean;
    /**
     * @param {() => void} swap makes the next screen, behind the passage
     * @returns {boolean} false: a passage is on its way already, and this is not done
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
/**
 * A passage that a game draws.
 */
export type Look = {
    /**
     * seconds until the screen is covered
     */
    cover: number;
    /**
     * seconds until it is free again
     */
    leave: number;
    /**
     * what calm motion fades, and what covers when there is no canvas
     */
    colour: string;
    /**
     * most canvas pixels per CSS pixel: 1.5, or 1 for a soft picture
     */
    ratio?: number;
    /**
     *   gets the canvas in CSS pixels and gives back what draws one moment. At `cover` seconds of 'in' every
     *   pixel has to be covered: the next screen is made behind it.
     */
    scene: (ctx: CanvasRenderingContext2D, width: number, height: number) => (phase: "in" | "out", seconds: number) => void;
};
