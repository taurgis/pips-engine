/**
 * The parts of his head by the bone that carries them: `inked` get an ink line, `plain` do not.
 * The ball of his head comes on its own: it wears the face.
 * @param {typeof import('../look/geo.js').PIP_DETAIL['high']} d
 * @returns {{ inked: [string, import('three').BufferGeometry[]][], plain: [string, import('three').BufferGeometry[]][],
 *             ball: import('three').BufferGeometry }}
 */
export function headParts(d: typeof import("../look/geo.js").PIP_DETAIL["high"]): {
    inked: [string, any[]][];
    plain: [string, any[]][];
    ball: any;
};
/** Where each bone of the head turns, in its numbers. */
export const JOINTS: Readonly<{
    earL: number[];
    earR: number[];
    gaze: number[];
    lids: number[];
    mouth: number[];
}>;
