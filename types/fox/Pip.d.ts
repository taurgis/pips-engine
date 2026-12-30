/**
 * The longest part of making Pip, in steps of one picture each. Run them all,
 * then `createPip` of the same quality takes what they made.
 * @internal
 * @param {import('../look/types.js').QualityPreset} [preset]
 * @returns {(() => void)[]}
 */
export function pipSteps(preset?: import("../look/types.js").QualityPreset, extras?: Readonly<import("./shape.js").Extras>): (() => void)[];
/**
 * Place and turn `group`; its origin is the floor under him. `chin`: how far he holds it up, in
 * radians, for a camera that looks down on him. `sits`: he points without getting up, for a game
 * in which what he points at lies behind him. `side`: which way he turns to cheer, 1 to his left (right
 * on the screen), -1 to his right: where he has the most room for his nose.
 * A game with `travel` places him with `act`, and his `chin` and `swim` do not count.
 * `steady`: he moves in steps of 1/120 s whatever the picture rate, so that a leap is the same on a
 * slow device as on a fast one. Without it he takes one step a picture, as he always has.
 * @param {{ preset?: import('../look/types.js').QualityPreset, seed?: number, chin?: number,
 *           sits?: boolean, side?: number, extras?: import('./shape.js').Extras,
 *           swim?: import('./swim.js').Swim | null, travel?: import('./travel-moves.js').Travel | null,
 *           steady?: boolean }} [options]
 */
export function createPip({ preset, seed, chin, sits, side, extras, swim, travel, steady }?: {
    preset?: import("../look/types.js").QualityPreset;
    seed?: number;
    chin?: number;
    sits?: boolean;
    side?: number;
    extras?: import("./shape.js").Extras;
    swim?: import("./swim.js").Swim | null;
    travel?: import("./travel-moves.js").Travel | null;
    steady?: boolean;
}): {
    group: any;
    bones: Record<string, Bone>;
    readonly pose: string;
    /** He needs every frame now: a leap or the start of a pose. */
    readonly busy: boolean;
    readonly landed: number;
    /** Whether he has something to hold down: then he rests with his paws on it. @param {boolean} on */
    holds(on: boolean): void;
    /** @param {string|null} mood a `PipMood` or a pose of gestures.js; null is sitting as usual */
    setPose(mood: string | null): void;
    /**
     * A leap that the caller carries him through: gathered (`k` 0 to 1), in the air (0 to 1),
     * standing where he came down, and null to sit again. The caller places and turns `group`.
     * With `travel`, `how` is any of travel.js, and `more` says where he is (travel-moves.js, `Pose`).
     * Or `how` is a name of the game's own, of `travelWith`.
     * @param {import('./travel.js').How|(string & {})|null} how @param {number} [k]
     * @param {Partial<import('./travel-moves.js').Pose> & Record<string, any>} [more]
     */
    act(how: import("./travel.js").How | (string & {}) | null, k?: number, more?: Partial<import("./travel-moves.js").Pose> & Record<string, any>): void;
    /** Which way he turns to cheer from now on, as `side` above. @param {number} next */
    turnsTo(next: number): void;
    /** Prick up both ears, once per thing in a chain. */
    perk(): void;
    /** A finger on him, on his left (1) or right (-1). Call what the tap does at once, as before:
     *  his answer does not hold it up. @param {number} [on] 1 his left, -1 his right */
    poke(on?: number): void;
    /** While the child holds a piece he starts nothing by himself: no look aside, no fidget.
     *  @param {boolean} on */
    hush(on: boolean): void;
    /** One hop on the spot. @param {number} [height] */
    hop(height?: number): void;
    /** Move his mouth for so many seconds. @param {number} seconds */
    say(seconds: number): void;
    /** Look at a point of the world, and point there; null lets him look round again.
     *  @param {[number, number, number]|null} at */
    look(at: [number, number, number] | null): void;
    /** 0 on land, 1 under water: he falls slower, and what hangs loose floats. @param {number} next */
    setWet(next: number): void;
    /** What he has round his head and keeps his front paws out of; null: nothing.
     *  @param {import('./moves.js').Guard|null} ball */
    setGuard(ball: import("./moves.js").Guard | null): void;
    setCalm(next: any): void;
    /** @param {number} dt in seconds */
    update(dt: number): void;
    dispose(): void;
};
