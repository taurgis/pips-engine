/**
 * Where the animal is, for its speed. `y` up; `x`, `z` on the floor; `turn` about y.
 * @typedef {{ x: number, y: number, z: number, turn: number }} At
 */
/** The springs of one animal. */
export function createLoose(): {
    rest: () => void;
    /**
     * On by `dt` seconds: the animal is now `at`, holding itself as `s`.
     * @param {Record<string, number>} s @param {At} at @param {number} dt
     */
    step(s: Record<string, number>, at: At, dt: number): void;
    /**
     * The numbers with the springs over them, in `into`, by `share` of the most.
     * @param {Record<string, number>} s @param {Record<string, number>} into @param {number} share
     */
    lay(s: Record<string, number>, into: Record<string, number>, share: number): Record<string, number>;
};
/**
 * The numbers with its loose parts as far out as they may be, several ways: what
 * the balls that measure an animal cover, so that none swings into anybody.
 * @param {Record<string, number>} s @param {number} share of the most
 */
export function loosened(s: Record<string, number>, share: number): {
    [x: string]: number;
}[];
/** @type {Readonly<Record<string, Spring>>} */
export const LOOSE: Readonly<Record<string, Spring>>;
/**
 * Where the animal is, for its speed. `y` up; `x`, `z` on the floor; `turn` about y.
 */
export type At = {
    x: number;
    y: number;
    z: number;
    turn: number;
};
/**
 * A number of a pose that hangs loose. `beat`: swings a second. `damp`: how soon
 * it rests, 1 without a swing. `up`, `on`, `round`: how much a change of the
 * speed upwards, forwards and of the turning pushes it. `lag`: how much it drags
 * behind when the pose itself moves it. `most`: how far it may be above the
 * number of the pose, `under` how far below it: ears flop back a long way and
 * barely stand up further, and nobody is stretched much taller than it was.
 */
export type Spring = {
    beat: number;
    damp: number;
    up: number;
    on: number;
    round: number;
    lag: number;
    most: number;
    under: number;
};
