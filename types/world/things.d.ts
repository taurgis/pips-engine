/** A broad tree of three heaps of leaves, for dusk and night. */
export function tree(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A willow with hanging boughs. */
export function willow(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** Half a ball of leaves in daylight: a lighter green where the sun is, never grey. */
export function leaves(made: any, [x, y, z]: [any, any, any], [rx, ry]: [any, any], colour: any, h: any, n?: number): void;
/** A round tree on its trunk in daylight. @param {string[]} colours three greens */
export function sunTree(made: any, [x, y, z]: [any, any, any], s: any, colours: string[], h: any): void;
/** A clump of reeds with one bulrush. */
export function reed(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A branching coral, or a bare bush. */
export function coral(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A mushroom with dots. */
export function shroom(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A fir with snow on it. */
export function fir(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A cottage with a lit door. */
export function house(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A town house with a gable, a chimney and two lit windows. */
export function gable(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A tower with a pointed roof and a lit window. */
export function tower(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A sailing boat. */
export function sail(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A lighthouse with its lamp. */
export function beam(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** Three crystals. */
export function gem(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A cloud that lies on the land. */
export function puff(made: any, [x, y, z]: [any, any, any], s: any, colour: any, h: any): void;
/** A boulder. */
export function rock(made: any, at: any, s: any, colour: any, h: any): void;
/** Two points of rock or ice, one behind the other. */
export function shards(made: any, at: any, s: any, colour: any, h: any): void;
/** A tall weed. */
export function weed(made: any, at: any, s: any, colour: any, h: any): void;
/** An arch of rock. */
export function stoneArch(made: any, at: any, s: any, colour: any, h: any): void;
/**
 * A post or a mast, `wide` to each side, `lean` to the right at its top.
 * @param {any} made @param {any} at x, y, z of its foot @param {number} s its height @param {string} colour @param {number} h haze
 * @param {{ wide?: number, lean?: number, glow?: string | null }} [how] `glow`: a light on top, of that colour
 */
export function pole(made: any, at: any, s: number, colour: string, h: number, { wide, lean, glow }?: {
    wide?: number;
    lean?: number;
    glow?: string | null;
}): void;
