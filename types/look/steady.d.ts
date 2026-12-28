/**
 * Judges two seconds of moving pictures at a time.
 *
 * @param {{ steady?: boolean, window?: number, goodRun?: number, shed?: () => boolean }} [options]
 *   `steady`: at 30 from the first picture on. `shed` is asked first when pictures are
 *   slow: true if it gave up something that was on top (LK6), and then nothing else changes
 */
export function createSteady({ steady: atOnce, window, goodRun, shed }?: {
    steady?: boolean;
    window?: number;
    goodRun?: number;
    shed?: () => boolean;
}): {
    /** True once this device draws at 30: it is not tried at 60 again in this visit. */
    readonly steady: boolean;
    /** Ms between two moving pictures; 0: every frame of the screen. */
    readonly beat: number;
    readonly sharpness: number;
    /** Enough good windows in a row for one step up, and none has failed yet. */
    readonly earned: boolean;
    /** True while the screen has 60 to give and nothing has been held back. */
    readonly full: boolean;
    /**
     * A picture was drawn.
     * @param {number} now ms @param {boolean} lively
     * @returns {'softer'|'steady'|'drop'|'back'|null}
     */
    frame(now: number, lively: boolean): "softer" | "steady" | "drop" | "back" | null;
    /** A step up: sharper by one, or `false` when it is as sharp as it gets. */
    sharper(): boolean;
    /** As soft as it was before the last step up. */
    softer(): void;
    /** The quality went up: it is on trial, and the count starts anew. */
    trial(): void;
    /** A level loads or programs are built: the next two pictures say nothing. */
    pause(): void;
    /** Another quality was chosen: what was seen of the last one does not count. */
    reset(): void;
};
/**
 * @file A pace a slow device can keep (IM4). Where the screen's own pace is out of
 * reach, 30 even pictures a second at full sharpness look calmer than an uneven 37,
 * so that comes first: a picture is never made softer for the sake of 60. Only a
 * device that cannot keep 30 either gets softer, and only after that loses its
 * shadows. No DOM and no Three.js, so tests can call it.
 */
/** Ms from one picture to the next at a steady 30. */
export const STEADY_MS: number;
/** A screen faster than 60 is not followed: every picture costs battery. */
export const FULL_MS: number;
/** Factors on the pixels of the screen, from sharp to soft. */
export const SHARPNESS: readonly number[];
