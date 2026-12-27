/**
 * `due(now)` says yes `fps` times a second, however fast the screen is, or every
 * time when the screen is slower than that.
 * @param {number} fps
 */
export function createTicker(fps: number): {
    /** @param {number} now ms */
    due(now: number): boolean;
    reset(): void;
};
export function createPace(): {
    /**
     * The next frame is drawn whatever moves: the canvas is new, or was hidden or
     * covered. The time until now is not part of its `dt`.
     * @param {number} now ms
     */
    reset(now: number): void;
    /**
     * Asked on every frame of the screen.
     * @param {number} now ms
     * @param {{ lively?: boolean, calm?: boolean, beat?: number }} [motion] `beat`:
     *   ms between two moving pictures, 0 or none for every frame (`engine.beat`)
     * @returns {number | null} seconds since the last picture, at most 0.1, or
     *   null: draw nothing now
     */
    frame(now: number, { lively, calm, beat }?: {
        lively?: boolean;
        calm?: boolean;
        beat?: number;
    }): number | null;
};
/**
 * @file How often a picture is drawn: every frame of the screen while something
 * moves, 30 times a second while only keys turn and sleepers breathe, and not at
 * all when calm motion leaves nothing that moves. No DOM: a frame loop feeds it
 * the time.
 */
/** Pictures a second while nothing happens. */
export const REST_FPS: 30;
