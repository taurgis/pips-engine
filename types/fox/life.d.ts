/**
 * @param {() => number} random springs.js `dice`
 * @param {{ foot: number[] }} out of motion.js
 * @param {{ side: Float64Array, lift: Float64Array }} tail the speeds of its pieces
 */
export function createLife(random: () => number, out: {
    foot: number[];
}, tail: {
    side: Float64Array;
    lift: Float64Array;
}): {
    state: {
        side: number;
        shift: number;
        yaw: number;
        pitch: number;
        glance: number;
        sinceGlance: number;
        tilt: number;
        blink: number;
        blinkFor: number;
        ear: number;
        earSide: string;
        earFor: number;
        earTurn: number;
        flick: number;
        fidget: string | null;
        fidgetFor: number;
        next: number;
        last: string;
        /** While the child holds a piece he starts nothing by himself. */
        quiet: boolean;
        breath: number;
    };
    blink: () => void;
    blinks: (dt: number) => void;
    /** How far a blink has his lids down now, 0 to 1. */
    lids(): number;
    /** His breath, -1 to 1: in and out, slower the sleepier he is.
     *  @param {number} dt @param {number} wet @param {number} sleepy 0 to 1 */
    breathe(dt: number, wet: number, sleepy: number): number;
    /** @param {number} dt @param {{ pose: string, looks: boolean, up: boolean, wet: number, away: boolean }} now
     *  `looks`: somebody else says where he looks; `up`: he is off the floor; `away`: he is on his way
     *  and not waiting */
    step(dt: number, { pose, looks, up, wet, away }: {
        pose: string;
        looks: boolean;
        up: boolean;
        wet: number;
        away: boolean;
    }): void;
};
