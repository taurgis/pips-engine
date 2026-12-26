/**
 * The making of him in parts, for a screen that may not stand still for all of it at once: run
 * every one of `steps`, then `join` gives the geometry. `userData.line` tells how much of its index
 * gets an ink line.
 * @param {import('../look/types.js').QualityPreset} preset
 */
export function pipShapes(preset: import("../look/types.js").QualityPreset, extras?: Readonly<Extras>): {
    steps: (() => void)[];
    join(): any;
};
/** All of him at once. @param {import('../look/types.js').QualityPreset} preset */
export function pipGeometry(preset: import("../look/types.js").QualityPreset, extras?: Readonly<Extras>): any;
/** The figure is built at twice its numbers, so the ink line is as thin as on everything else. */
export const SIZE: 2;
/**
 * The bones after those of his body (rig.js BONES), each with where it turns at rest and what it
 * hangs on; no parent is the figure itself.
 */
export const MORE_BONES: readonly ({
    name: string;
    parent: string;
    at: any[];
} | {
    name: string;
    parent: any;
    at: any;
})[];
export const NAMES: readonly string[];
/** What one game has him wear besides, such as a wind-up key: bones, shapes and how they move.
 *  @typedef {{ bones: { name: string, parent: string, at: number[] }[], parts(detail: any): [string, BufferGeometry][],
 *    move(bones: Record<string, any>, out: any, size: number): void }} Extras */
/** Nothing: most games. @type {Readonly<Extras>} */
export const NO_EXTRAS: Readonly<Extras>;
export function namesWith(extras: Extras): string[];
/**
 * What one game has him wear besides, such as a wind-up key: bones, shapes and how they move.
 */
export type Extras = {
    bones: {
        name: string;
        parent: string;
        at: number[];
    }[];
    parts(detail: any): [string, BufferGeometry][];
    move(bones: Record<string, any>, out: any, size: number): void;
};
