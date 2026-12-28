/** The next piece of a kind's shapes, if they are not there yet. */
export function further(kind: Kind, preset: Preset): void;
/** @param {Kind} kind @param {Preset} preset */
export function shapesOf(kind: Kind, preset: Preset): any;
/** Steps a kind: up to three lists of parts and one for what it wears, two halves of one shape, and the
 *  other. One that is not needed does nothing. */
export const PIECES: 7;
export type Kind = import("./animals.js").Kind;
export type Preset = "high" | "balanced" | "saver";
