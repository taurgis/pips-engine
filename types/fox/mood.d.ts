/** A front paw that would go into the round thing about his head stays outside it: it gives way
 *  sideways, and as far down as it has to. */
export function keepOut(s: Sheet, { up, ahead, radius }: Guard): void;
/** His body as his mood has it: he sits, unless it has him stand, gather, bow or lie down. */
export function resting({ at, out }: any, low?: number): import("./sheet.js").Sheet;
/**
 * His mood laid over a sheet, and what it asks of his face.
 * @param {Sheet} s @param {any} motion of motion.js
 * @param {{ air?: number, back?: number, tucked?: number, joy?: number, down?: number, low?: number }} how each 0 to 1:
 *   how much he is off the ground and how far he is coming down again; how far he looks back at the
 *   child while his body points; how far his front paws stay under what is round his head (`Guard`);
 *   how far his hop is the one of joy under it (a swimmer has none); and how much of a roof is over
 *   him, under which he keeps himself small
 * @returns {{ sheet: Sheet, face: import('./figure.js').Face }}
 */
export function mood(s: Sheet, motion: any, { air, back, tucked, joy, down, low }: {
    air?: number;
    back?: number;
    tucked?: number;
    joy?: number;
    down?: number;
    low?: number;
}): {
    sheet: Sheet;
    face: import("./figure.js").Face;
};
export type Sheet = import("./sheet.js").Sheet;
/**
 * A round thing about his head that his front paws stay out of, such as a diving helmet: so far
 * above and ahead of where his head turns, and so wide, in model units. `tucked`, 0 to 1: how far
 * it has him keep his paws before his chest when he jumps for joy or waves.
 */
export type Guard = {
    up: number;
    ahead: number;
    radius: number;
    tucked: number;
};
