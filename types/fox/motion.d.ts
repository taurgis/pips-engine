/** `swim`: for a fox that swims under water (swim.js).
 *  @param {{ seed?: number, side?: number, swim?: import('./swim.js').Swim | null }} [options] */
export function createMotion({ seed, side, swim }?: {
    seed?: number;
    side?: number;
    swim?: import("./swim.js").Swim | null;
}): {
    at: Record<string, any>;
    speed: {};
    out: {
        blink: number;
        swim: number;
        hop: number;
        fly: number;
        leap: number;
        foot: number[];
        stretch: number;
        breathe: number;
        key: number;
        tail: Float64Array<ArrayBuffer>;
        lift: Float64Array<ArrayBuffer>;
    };
    readonly pose: string;
    readonly calm: boolean;
    /** How often he has come down: for a sound or a puff of dust. */
    readonly landed: number;
    /**
     * Moving too fast for a slower picture: a leap, the start of a pose, a calm
     * fade. Waiting, looking round and a fidget look fine at half rate.
     */
    readonly busy: boolean;
    /** Which way he turns to cheer from now on: see `createPip`. */
    turnsTo(next: any): void;
    setPose(next: any): void;
    /** One hop on the spot, whatever he is doing. */
    hop(height?: number): void;
    /** A finger on him, on his left (1) or right (-1): three answers in turn (touch.js). */
    poke(on?: number): void;
    /** While the child holds a piece, he starts nothing by himself. */
    hush(on: any): void;
    /** He is on a way (travel-moves.js) and not waiting: no fidget. @param {boolean} on */
    away(on: boolean): void;
    perk(): void;
    say(seconds: any): void;
    /** Look at a side, in radians from straight ahead; null lets him look round again. */
    look(yaw: any, pitch?: number): void;
    /** What `point` points at: a direction [x, y, z] of length 1, or null. */
    aim(way: any): void;
    /** 0 on land, 1 under water, and anything between. */
    setWet(next: any): void;
    setCalm(next: any): void;
    step(dt: any): void;
};
