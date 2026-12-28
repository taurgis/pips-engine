/**
 * The pieces, back to front. A piece is given round its own middle where it
 * turns with the head, and in the owl's own place (feet at 0, 0) where it does
 * not.
 * @param {{ add(outline: number[][], colour: string): any }} marks
 */
export function makeOwl(marks: {
    add(outline: number[][], colour: string): any;
}): {
    still: any[];
    head: any[];
    back: any[];
    face: ({
        angle: number;
        y: number;
        piece: any;
        glint?: undefined;
        lid?: undefined;
    } | {
        angle: number;
        y: number;
        piece: any;
        glint: boolean;
        lid?: undefined;
    } | {
        angle: number;
        y: number;
        piece: any;
        lid: boolean;
        glint?: undefined;
    })[];
};
/**
 * Writes the owl with its feet at `at`.
 * @param {Float32Array} array the sheet's positions
 * @param {ReturnType<typeof makeOwl>} parts
 * @param {{ at: [number, number, number], size: number, turn: number, shut: number, bob: number }} pose
 *   `turn`: how far the head is round, in radians; `shut`: the lids, 0 to 1; `bob`: the head to a side
 */
export function paintOwl(array: Float32Array, parts: ReturnType<typeof makeOwl>, { at, size, turn, shut, bob }: {
    at: [number, number, number];
    size: number;
    turn: number;
    shut: number;
    bob: number;
}): void;
export function oval(cx: any, cy: any, rx: any, ry: any, count?: number): any[][];
