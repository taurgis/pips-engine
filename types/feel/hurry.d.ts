/**
 * The clock of a movement that can be hurried. Its pace climbs evenly, so that
 * what is left is gone after `seconds`.
 * @param {{ seconds?: number }} [options]
 */
export function createHurry({ seconds }?: {
    seconds?: number;
}): {
    readonly on: boolean;
    /**
     * @param {number} left seconds of movement still to come at the usual pace
     * @returns {boolean} it goes quicker now; less than `seconds` is left as it is
     */
    start(left: number): boolean;
    /** @param {number} dt seconds @returns {number} how far the movement's clock goes on in them */
    step(dt: number): number;
    stop(): void;
};
/**
 * The fingers and buttons that came while something moved, in their order. A game
 * calls `down`, `move`, `up` and `cancel` from its own finger, and `next` once all
 * rests, for as long as nothing starts to move again.
 *
 * @param {Object} deps what a finger does in the game
 * @param {(x: number, y: number) => void} deps.down
 * @param {(x: number, y: number) => void} deps.move
 * @param {(x: number, y: number) => void} deps.up
 */
export function createWaiting({ down, move, up }: {
    down: (x: number, y: number) => void;
    move: (x: number, y: number) => void;
    up: (x: number, y: number) => void;
}): {
    readonly size: number;
    down(x: number, y: number): void;
    /** @returns {boolean} the finger still waits: the game does nothing with it */
    move(x: number, y: number): boolean;
    /** @returns {boolean} as `move` */
    up(x: number, y: number): boolean;
    /** A button or a key that waits its turn. @param {() => void} act */
    later(act: () => void): void;
    /** The system took the finger away. */
    cancel(): void;
    /**
     * Does the oldest thing that waits. A finger that is still down is the game's
     * from here on.
     * @returns {boolean} there was one
     */
    next(): boolean;
    /** The level is left, or the picture was cut after all. */
    clear(): void;
};
/**
 * @file Hurry, do not cut (GF2, docs/game-feel.md). A finger that comes while
 * something still moves does not make the picture jump to its end: what moves goes
 * on, quicker and quicker, and is there in under half a second. Then the finger's
 * move starts. `createHurry` is the clock, `createWaiting` keeps the fingers until
 * then. No DOM. In calm motion a game uses neither: there a finger cuts, as before.
 */
/** Seconds in which the rest of a movement goes by. */
export const HURRY_S: 0.45;
