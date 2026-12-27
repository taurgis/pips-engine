export function createTouch(): {
    readonly felt: boolean;
    /** A tap on his left (1) or right (-1); false if he is still busy with the last one.
     *  @returns {boolean} */
    tap(on?: number): boolean;
    /** @param {number} dt */
    step(dt: number): void;
    forget(): void;
    /** Lay the answer over `want`. In `calm` only his face answers. @param {Record<string, number>} want */
    answer(want: Record<string, number>, calm?: boolean): void;
};
/**
 * @file A finger on Pip: he looks to where it is for a moment, then answers. Three answers in
 * turn, and one at a time, so that many taps make no pile of them. Pure numbers, no Three.js.
 */
/** Seconds a touch is felt: until then another tap changes nothing. */
export const FELT_S: 1.3;
