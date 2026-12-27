/** Smooth 0..1 step between the two edges, in either order. */
export function ramp(edge0: any, edge1: any, x: any): number;
/**
 * Colour a shape. `spec` is a colour, a function (x, y, z, nx, ny, nz, out) or
 * `{ dark, light, gradient?, masks? }`: darker below, lighter on top, then each
 * mask `{ color, w }` blended where `w(x, y, z, nx, ny, nz)` says so.
 */
export function paint(geometry: any, spec: any, tint?: number): any;
/**
 * One flat colour on every vertex, and nothing else: for shapes with a material
 * of their own, which needs no shading and no tint.
 */
export function paintAll(geometry: any, colour: any): any;
/** A colour with its shaded side, for `paint`. */
export function soft(hex: any): {
    dark: any;
    light: any;
};
/** Ellipsoid. `shape(v, u)` may bend point v; u is the same point on the unit sphere. */
export function blob({ c, r, seg, shape, rot }: {
    c: any;
    r: any;
    seg: any;
    shape?: any;
    rot?: any;
}, spec: any, tint?: number): any;
/**
 * Rounded box. The coarsest quality makes a squared-off ball, at a third of the cost.
 * @param {{ c?: number[], size: number[], radius: number, rot?: number[],
 *           detail: { box: number, [more: string]: any } }} shape
 * @param {any} spec see `paint`
 * @param {number} [tint]
 */
export function box({ c, size: [w, h, d], radius, rot, detail }: {
    c?: number[];
    size: number[];
    radius: number;
    rot?: number[];
    detail: {
        box: number;
        [more: string]: any;
    };
}, spec: any, tint?: number): any;
/** Cylinder or cone along an axis, with crisp flat ends. */
export function cyl({ c, r, top, len, axis, sides, rot }: {
    c: any;
    r: any;
    top?: any;
    len: any;
    axis?: string;
    sides: any;
    rot?: any;
}, spec: any, tint?: number): any;
/** Ring from a torus; `arc` below a full turn gives a bent sausage. */
export function ring({ c, radius, tube: thickness, rot, seg, arc }: {
    c: any;
    radius: any;
    tube: any;
    rot?: any;
    seg: any;
    arc?: number;
}, spec: any, tint?: number): any;
/** Flat box without rounding, for strokes and planks. */
export function slab({ c, size, rot }: {
    c: any;
    size: any;
    rot?: any;
}, spec: any, tint?: number): any;
/** Swept tube along a smooth path, closed at both ends: tails. */
export function tube({ path, steps, sides, radius, color }: {
    path: any;
    steps: any;
    sides: any;
    radius: any;
    color: any;
}, tint?: number): any;
/** z on an ellipsoid at (x, y), to glue eyes onto a head. */
export function surfaceZ({ c, r }: {
    c: any;
    r: any;
}, x: any, y: any, inset?: number): number;
/** Glue shapes into one. */
export function merge(parts: any): any;
/** How finely each quality builds its models. */
export const DETAIL: Readonly<{
    high: {
        level: number;
        box: number;
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        sides: number;
        ring: number[];
        tube: number[];
    };
    balanced: {
        level: number;
        box: number;
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        sides: number;
        ring: number[];
        tube: number[];
    };
    saver: {
        level: number;
        box: number;
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        sides: number;
        ring: number[];
        tube: number[];
    };
}>;
/** Places on High: round things get more corners; flat boxes would gain nothing. */
export const ROUND: Readonly<{
    level: 2;
    box: 1;
    big: number[];
    mid: number[];
    small: number[];
    tiny: number[];
    sides: 16;
    ring: number[];
    tube: number[];
}>;
/**
 * Pip per quality: he is the largest thing a child looks at, so he is rounder than the rest. Old
 * iPads play on Balanced; on the second measurement there a thousand triangles cost 0.02 ms.
 * `eye` and `ear` are for his eyes and ears, where corners show first. Battery saver is coarse.
 */
export const PIP_DETAIL: Readonly<{
    high: {
        level: number;
        box: number;
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        eye: number[];
        ear: number[];
        sides: number;
        ring: number[];
        tube: number[];
    };
    balanced: {
        level: number;
        box: number;
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        eye: number[];
        ear: number[];
        sides: number;
        ring: number[];
        tube: number[];
    };
    saver: {
        eye: number[];
        ear: number[];
        level: number;
        box: number;
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        sides: number;
        ring: number[];
        tube: number[];
    };
}>;
/** Shades of grey that take the item's colour where `tint` is above 0. */
export const CLAY: Readonly<{
    dark: any;
    light: any;
}>;
