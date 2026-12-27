/**
 * The shapes as markup, for a `<symbol>` in a page or a script that draws an icon.
 * @param {readonly Shape[]} [extras] what a game lays over him
 */
export function pipFaceMarkup(extras?: readonly Shape[]): string;
/**
 * Pip as an `<svg>` of a page. It says nothing to a screen reader: the button or
 * the picture around it has the name.
 * @param {{ className?: string, extras?: readonly Shape[], doc?: Document }} [how]
 */
export function pipFace({ className, extras, doc }?: {
    className?: string;
    extras?: readonly Shape[];
    doc?: Document;
}): SVGSVGElement;
/** The viewBox the shapes are drawn for. */
export const PIP_BOX: "21 8 78 107";
/** @type {readonly Shape[]} Head and scarf, back to front. */
export const PIP_FACE: readonly Shape[];
/**
 * an SVG element and its attributes
 */
export type Shape = [string, Record<string, string | number>];
