/**
 * Three.js turns the normals of a skinned mesh as if every bone had the same
 * size in all directions. An animal behind the glass is flat, so its normals
 * are turned the right way here, as Three.js does for instances.
 */
export function fixSkinNormals(shader: any): void;
/** The look of the whole game, on a part that may be flat. */
export function skinnedLook(): any;
/** The same, made in one go. */
export function buildShape(kind: any, preset: any): {
    solid: any;
    line: any;
    bones: {
        name: string;
        parent: number;
        at: number[];
        rest: number[];
    }[];
};
/**
 * The mesh of one kind at one quality, and where its bones rest, made a piece at a time.
 * @yields {void} between the pieces
 */
export function shaping(kind: any, preset: any): Generator<any, {
    solid: any;
    line: any;
    bones: {
        name: string;
        parent: number;
        at: number[];
        rest: number[];
    }[];
}, any>;
/**
 * @param {Kind} kind
 * @param {ReturnType<typeof buildShape>} shape
 * @param {{ at: [number, number, number], floor: number }} where
 * @returns {Animal}
 */
export function createRigged(kind: Kind, shape: ReturnType<typeof buildShape>, { at, floor }: {
    at: [number, number, number];
    floor: number;
}): Animal;
/**
 * A swimmer per quality: it is looked in the eye, so its large round forms and
 * its eyes are finer than those of the scenery. It costs hardly more, as only
 * one moves at a time.
 */
export const ANIMAL_DETAIL: Readonly<{
    high: {
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        ring: number[];
        level: number;
        box: number;
        sides: number;
        tube: number[];
    };
    balanced: {
        big: number[];
        mid: number[];
        small: number[];
        tiny: number[];
        ring: number[];
        level: number;
        box: number;
        sides: number;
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
/** Shared by every swimmer; a game that colours them clones it. */
export const animalMaterial: any;
export type AnimalSound = string;
export type Animal = {
    object: any;
    long: number;
    sounds: [number, any][];
    pose(what: Moment["what"], t: number, calm?: boolean, dir?: number): void;
    dispose(): void;
};
/**
 * `what` is what it does. `f`: seconds since it was freed (0 behind the glass). `t`: the clock for
 * what goes on and on. `sway`: how much of that, less in calm motion. `dir`: only for `pass`, to
 * which side it goes by, 1 is to the right.
 */
export type Moment = {
    what: "wait" | "out" | "sit" | "swim" | "pass";
    f: number;
    t: number;
    sway: number;
    dir: number;
};
export type Kind = {
    long: number;
    sounds: [number, any][];
    back: number;
    fit?: [size: number, x: number, y: number];
    mirrors?: boolean;
    shape(detail: typeof ANIMAL_DETAIL.high): Generator<void, {
        parts: any[];
        chains?: any[];
    }>;
    moves(at: [number, number, number], floor: number): (bone: Record<string, any>, moment: Moment) => void;
};
