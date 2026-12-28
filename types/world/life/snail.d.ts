/** @param {{ add(outline: number[][], colour: string): any }} marks */
export function makeSnail(marks: {
    add(outline: number[][], colour: string): any;
}): {
    farStalk: any[];
    farEye: any;
    farFeeler: any[];
    foot: {
        edge: any;
        fill: any;
    };
    ripples: any[];
    neck: any[];
    head: {
        edge: any;
        fill: any;
    };
    shell: {
        edge: any;
        fill: any;
    };
    whorl: any;
    spiral: any[];
    stalk: any[];
    eye: any;
    feeler: any[];
};
/**
 * Writes the snail. `x`, `ground` and `z` say where it is; `facing` 1 looks to
 * the right, -1 to the left, and between the two it is turning. `out` 0 is all
 * in the shell, `stalks` how far the feelers are out, `lift` how high it raises
 * its head, `wave` how far the waves of the foot have run.
 */
export function paintSnail(array: any, parts: any, { x, ground, z, facing, out, stalks, lift, wave }: {
    x: any;
    ground: any;
    z: any;
    facing: any;
    out: any;
    stalks: any;
    lift: any;
    wave: any;
}): void;
/**
 * The life of one snail. It starts hidden behind what stands at `home`, and
 * `way` (1 or -1) is the side it comes out on.
 */
export function createSnail(home: any, way: any): {
    x: any;
    facing: any;
    out: number;
    stalks: number;
    lift: number;
    wave: number;
    /** hid, peek, coming, rest, turning, back, settling, shy */
    mode: string;
    t: number;
    /** What it was doing when it was touched. */
    was: string;
} & {
    peek: () => void;
    touch: (calm: any) => void;
    rest: () => boolean;
    /** @returns {boolean} whether the picture changed */
    step(dt: any): boolean;
};
/** World units a second. A real one is slower still. */
export const SNAIL_SPEED: 0.09;
/** How far it creeps from what it hides behind. */
export const SNAIL_REACH: 0.48;
