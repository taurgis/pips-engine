/** What a fox that travels takes: `createPip({ travel: TRAVEL })`. */
export const TRAVEL: Readonly<{
    moves: typeof createTravelMoves;
}>;
export function travelWith(own: Own): Travel;
/**
 * What a game has him do besides, by the name it calls with `act`: each gives a sheet for how far through it he is
 * (0 to 1). `more` is what the game gave `act` along with it.
 */
export type Own = Readonly<Record<string, (k: number, more: import("./travel.js").PipMore & Record<string, any>) => Sheet>>;
/**
 * Where he is and what he does there. `how`, `k`: the pose and how far through it; `x`, `y`, `z`: where;
 * `turn` and `tilt`: which way he faces and leans; `far`: the ground covered; `low`: how far a roof is over him.
 */
export type Pose = {
    how: import("./travel.js").How | (string & {});
    k?: number;
    x: number;
    y: number;
    z: number;
    turn: number;
    tilt?: readonly number[];
    far?: number;
    low?: number;
};
export type Sheet = import("./sheet.js").Sheet;
export type Travel = Readonly<{
    moves: typeof createTravelMoves;
}>;
/** What a game has him do besides, by the name it calls with `act`: each gives a sheet for how far through it he is
 *  (0 to 1). `more` is what the game gave `act` along with it.
 *  @typedef {Readonly<Record<string, (k: number, more: import('./travel.js').PipMore & Record<string, any>) => Sheet>>} Own */
/**
 * @param {ReturnType<typeof import('./figure.js').createFigure>} figure
 * @param {any} motion of motion.js
 * @param {import('three').Object3D} group what is placed and turned: the figure is inside it
 * @param {{ sits?: boolean, extras?: import('./shape.js').Extras, own?: Own }} [options]
 */
declare function createTravelMoves(figure: ReturnType<typeof import("./figure.js").createFigure>, motion: any, group: any, { sits, extras, own: others }?: {
    sits?: boolean;
    extras?: import("./shape.js").Extras;
    own?: Own;
}): {
    /** @param {Pose|null} at */
    set(at: Pose | null): void;
    /** A finger or a level change needs him at once: no blend from what he did before. */
    readonly moving: boolean;
    /** Where the thing is that he points at: a direction of length 1 from his eyes, or null. */
    aim(way: readonly number[] | null): void;
    setGuard(): void;
    setCalm(next: boolean): void;
    /** After his mood has moved in this frame. @param {number} dt @param {number} _held
     *  @param {boolean} [draw] whether a picture follows; without one the figure is left as it is */
    update(dt: number, _held: number, draw?: boolean): void;
};
export {};
