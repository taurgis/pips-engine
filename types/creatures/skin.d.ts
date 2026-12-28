/**
 * Everything of an animal of one piece but its skin: what does not join, its
 * eyes with their whites and their strokes. Rims round the eyes go.
 * @param {Kind} kind @param {Preset} preset @returns {Part[][]}
 */
export function dressing(kind: Kind, preset: Preset): Part[][];
/**
 * @param {Kind} kind @param {SkinData} data @returns {Kind}
 */
export function skinned(kind: Kind, data: SkinData): Kind;
export function joinedOf(kind: Kind, preset: Preset): import("./animal-parts.js").Part[];
export function strokes(kind: Kind): boolean;
export function stampOf(kind: Kind): string;
export type Kind = import("./animals.js").Kind & {
    apart?: RegExp;
};
export type Preset = "high" | "balanced" | "saver";
export type Part = import("./animal-parts.js").Part;
/**
 * What a skin's file holds. None for the battery saver: there it stays stacked.
 */
export type SkinData = {
    of: string;
    names: string[];
    stroke: boolean;
    high: import("../skin/pack.js").Packed;
    balanced: import("../skin/pack.js").Packed;
};
