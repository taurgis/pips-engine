/**
 * The parts of his head by the bone that carries them: `inked` get an ink line, `plain` do not.
 * @param {typeof import('../look/geo.js').DETAIL['high']} d
 * @returns {Record<'inked'|'plain', [string, import('three').BufferGeometry[]][]>}
 */
export function headParts(d: typeof import("../look/geo.js").DETAIL["high"]): Record<"inked" | "plain", [string, any[]][]>;
/** Where each bone of the head turns, in its numbers. */
export const JOINTS: Readonly<{
    earL: number[];
    earR: number[];
    gaze: number[];
    lids: number[];
    mouth: number[];
}>;
