/** A list of triangles that becomes one geometry. */
export function soup(): {
    tri(a: any, b: any, c: any, colours: any, h: any): void;
    quad(a: any, b: any, c: any, d: any, [ca, cb, cc, cd]: [any, any, any, any], h: any): void;
    readonly count: number;
    build(): any;
};
/** A boulder, a bush or a round coral: half a ball, lit from the upper left. */
export function dome(made: any, [x, y, z]: [any, any, any], [rx, ry]: [any, any], colour: any, h: any, n?: number): void;
/** A point of rock, ice or crystal, or a reed: a lit and a shaded face. */
export function spike(made: any, [x, y, z]: [any, any, any], [wide, high]: [any, any], colour: any, h: any, lean?: number): void;
/** A weed that reaches up in a wave, with a lit edge. */
export function ribbon(made: any, [x, y, z]: [any, any, any], [wide, high]: [any, any], colour: any, h: any, seed?: number): void;
/** A coral with arms, thick below and round at its tips. */
export function branches(made: any, [x, y, z]: [any, any, any], size: any, colour: any, h: any): void;
/** An arch of rock, with light on its back and shade inside. */
export function arch(made: any, [x, y, z]: [any, any, any], [rx, ry]: [any, any], colour: any, h: any): void;
/** A post, a mast or a pipe: a strip lit on its left. `glow` makes its top a light. */
export function post(made: any, [x, y, z]: [any, any, any], [wide, high]: [any, any], colour: any, h: any, lean?: number, glow?: any): void;
/**
 * One rise of the land, or of the bottom of the sea: its skin in patches, lit
 * where it faces the light, pale along its crest and gone in the haze at its
 * foot, `foot` more there. `veil` thickens the haze at `x`.
 * @param {{ z: number, deep: number, crest: (x: number) => number, colours: string[], haze: number,
 *   veil?: (x: number) => number, foot?: number, wide?: number, step?: number }} ridge
 */
export function rise(made: any, ridge: {
    z: number;
    deep: number;
    crest: (x: number) => number;
    colours: string[];
    haze: number;
    veil?: (x: number) => number;
    foot?: number;
    wide?: number;
    step?: number;
}, floor: any, seed: any): void;
export function lit(colour: any, k: any): any;
