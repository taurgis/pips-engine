/** A leaf: its rim, its blade and its midrib. */
export function makeLeaf(marks: any, kind: any, colour: any): any[];
/** Writes a leaf turned by `turn`, seen `wide` of its full width. */
export function paintLeaf(array: any, leaf: any, [ox, oy, oz]: [any, any, any], turn: any, wide: any, size: any): void;
/** Where a falling leaf is, and how it is turned, `t` seconds after it let go. */
export function fallingAt({ x, top, z, phase, sway, tumbles, side }: {
    x: any;
    top: any;
    z: any;
    phase: any;
    sway: any;
    tumbles: any;
    side: any;
}, t: any): {
    at: At;
    turn: number;
    wide: number;
};
/** @typedef {[number, number, number]} At */
export const INK: "#4a2a1a";
export const COLOURS: string[];
/** World units a second, straight down. */
export const SPEED: 0.42;
/** @type {[number, number][][]} */
export const LEAVES: [number, number][][];
export function grow(outline: any, by: any): any;
export type At = [number, number, number];
