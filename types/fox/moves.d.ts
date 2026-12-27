/**
 * @param {ReturnType<typeof import('./figure.js').createFigure>} figure
 * @param {any} motion of motion.js
 * @param {number} chin how far his chin is up and his head back, for a camera that looks down on him
 * @param {import('three').Object3D} group what the caller places and turns: the figure is inside it
 * @param {boolean} [sits] he stays sitting to point (poses.js `spotting`)
 * @param {import('./shape.js').Extras} [extras] what a game has him wear besides
 * @param {import('./swim.js').Swim | null} [swim] for a fox that swims under water
 */
export function createMoves(figure: ReturnType<typeof import("./figure.js").createFigure>, motion: any, chin: number, group: any, sits?: boolean, extras?: import("./shape.js").Extras, swim?: import("./swim.js").Swim | null): {
    /** @param {Act|null} next */
    set(next: Act | null): void;
    /** Where the thing is that he points at: a direction of length 1 from his eyes, or null. */
    aim(way: readonly number[] | null): void;
    /** He goes from one sheet to the next, or is asked to act. */
    readonly moving: boolean;
    setCalm(next: boolean): void;
    setGuard(next: Guard | null): void;
    /** After his mood has moved in this frame. @param {number} dt @param {number} held seconds in his pose
     *  @param {boolean} [draw] whether a picture follows; without one the figure is left as it is */
    update(dt: number, held: number, draw?: boolean): void;
};
export type Sheet = import("./sheet.js").Sheet;
export type Guard = import("./mood.js").Guard;
/**
 * What his body is asked to do besides his mood.
 */
export type Act = {
    how: "gather" | "leap" | "stand";
    k: number;
};
