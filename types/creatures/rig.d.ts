/**
 * The making of one shape in small steps: its parts, then the solid glued, then
 * the ink line. `done` gets it when the last step has run.
 * @param {Kind} kind @param {any} detail of `DETAIL` @param {any} preset the quality
 * @param {(shape: Shape) => void} done
 * @returns {(() => void)[]}
 */
export function shaping(kind: Kind, detail: any, preset: any, done: (shape: Shape) => void): (() => void)[];
export function straight(rigged: Rigged): (t: number, since: number, first: boolean) => boolean;
/**
 * One creature from its kind and a shape of it (`shaping`). Its mesh is named
 * `name`, its ink line `name ink`.
 * @param {Kind} kind @param {Shape} shape
 * @param {{ name?: string, goOver?: GoOver,
 *   overlay?: ((numbers: Record<string, any>, since: Since) => void)|null }} [options]
 * @returns {Creature}
 */
export function createRigged(kind: Kind, shape: Shape, { name, goOver, overlay }?: {
    name?: string;
    goOver?: GoOver;
    overlay?: ((numbers: Record<string, any>, since: Since) => void) | null;
}): Creature;
/**
 * @typedef {{ name: string, in?: string, pivot: number[], shapes?: any[], details?: any[],
 *   blend?: [string, number, number], most?: number }} Part
 */
/** @typedef {{ what: 'live'|'act'|'arrive', t: number, calm: boolean }} Moment */
/** @typedef {(bone: Record<string, any>, moment: Moment) => void} Move */
/**
 * @typedef {{ bone: Record<string, any>, where(name: string, point: number[]): number[],
 *   lay(numbers: Record<string, any>): void }} Rig
 */
/**
 * @typedef {{ long: number, sounds: [number, any][], arrive: { long: number, from: number[], sounds: [number, any][] },
 *   build(detail: any, preset: any): (() => Part[])[], moves(rig?: Rig): Move }} Kind
 */
/** @typedef {{ solid: any, line: any, bones: { name: string, parent: number, at: number[] }[] }} Shape */
/**
 * What `goOver` works with: the bones as the kind has just placed them, and how
 * each stood when the last thing ended.
 * @typedef {{ kind: any, bones: Bone[], from: { at: Vector3, turn: Quaternion, size: Vector3 }[] }} Rigged
 */
/**
 * Given once for a creature. It returns what is called for every picture of a
 * going over, with the time `t` of what is done now, the time `since` it began
 * on the same clock, and whether this is its first picture. It moves the bones
 * back towards `from`, and gives false once nothing is left to do.
 * @typedef {(rigged: Rigged) => (t: number, since: number, first: boolean) => boolean} GoOver
 */
/**
 * What `overlay` gets beside the numbers: the seconds since the last picture of
 * the same thing (0 when there is none), how fast the whole creature went in the
 * picture before, in its own units a second, and calm motion.
 * @typedef {{ dt: number, speed: number, calm: boolean }} Since
 */
/**
 * @typedef {{ object: Group, long: number, sounds: [number, any][],
 *   arrive: { long: number, from: any, sounds: [number, any][] },
 *   pose(what: string, t: number, calm?: boolean): void, poke(side?: number): void, dispose(): void }} Creature
 */
/** Seconds in which the last pose goes over into the next thing, with `straight`. @type {number} */
export const BLEND_S: number;
export type Part = {
    name: string;
    in?: string;
    pivot: number[];
    shapes?: any[];
    details?: any[];
    blend?: [string, number, number];
    most?: number;
};
export type Moment = {
    what: "live" | "act" | "arrive";
    t: number;
    calm: boolean;
};
export type Move = (bone: Record<string, any>, moment: Moment) => void;
export type Rig = {
    bone: Record<string, any>;
    where(name: string, point: number[]): number[];
    lay(numbers: Record<string, any>): void;
};
export type Kind = {
    long: number;
    sounds: [number, any][];
    arrive: {
        long: number;
        from: number[];
        sounds: [number, any][];
    };
    build(detail: any, preset: any): (() => Part[])[];
    moves(rig?: Rig): Move;
};
export type Shape = {
    solid: any;
    line: any;
    bones: {
        name: string;
        parent: number;
        at: number[];
    }[];
};
/**
 * What `goOver` works with: the bones as the kind has just placed them, and how
 * each stood when the last thing ended.
 */
export type Rigged = {
    kind: any;
    bones: Bone[];
    from: {
        at: Vector3;
        turn: Quaternion;
        size: Vector3;
    }[];
};
/**
 * Given once for a creature. It returns what is called for every picture of a
 * going over, with the time `t` of what is done now, the time `since` it began
 * on the same clock, and whether this is its first picture. It moves the bones
 * back towards `from`, and gives false once nothing is left to do.
 */
export type GoOver = (rigged: Rigged) => (t: number, since: number, first: boolean) => boolean;
/**
 * What `overlay` gets beside the numbers: the seconds since the last picture of
 * the same thing (0 when there is none), how fast the whole creature went in the
 * picture before, in its own units a second, and calm motion.
 */
export type Since = {
    dt: number;
    speed: number;
    calm: boolean;
};
export type Creature = {
    object: Group;
    long: number;
    sounds: [number, any][];
    arrive: {
        long: number;
        from: any;
        sounds: [number, any][];
    };
    pose(what: string, t: number, calm?: boolean): void;
    poke(side?: number): void;
    dispose(): void;
};
