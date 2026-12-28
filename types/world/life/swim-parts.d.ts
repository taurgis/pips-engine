/** A big rounded form, darker below and lighter on top. */
export function form(detail: any, c: any, r: any, colour: any, rot?: any): any;
/** A smaller one in one colour. `size` is one of the segment counts of `detail`. */
export function ball(detail: any, c: any, r: any, colour: any, { rot, size }?: {
    rot?: any;
    size?: string;
}): any;
/** Eyes that look at you, with a shine. `gap` turns the pupils inwards. */
export function eyes(detail: any, x: any, y: any, z: any, r: any, gap?: number): {
    shapes: any[];
    details: any[];
};
export function smile(detail: any, radius: any, c: any): any;
/**
 * A round limb along +y from 0 to `length`, for a chain of bones: around it,
 * angle 0 is +x and a quarter turn is +z, towards the viewer.
 * @param {{ x?: number, length: number, rings: number, sides: number,
 *           radius: (s: number) => number, colour: (s: number, angle: number, out: Color) => void }} spec
 *   `s` runs from 0 at the root to 1 at the tip; `x` moves the whole limb aside
 */
export function limb({ x, length, rings, sides, radius, colour }: {
    x?: number;
    length: number;
    rings: number;
    sides: number;
    radius: (s: number) => number;
    colour: (s: number, angle: number, out: Color) => void;
}): any;
export function darker(hex: any, k?: number): string;
export function lighter(hex: any, k?: number): string;
export function both(make: any): any[];
