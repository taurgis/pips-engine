/**
 * @file What a game's kit of places does, whatever its places are: making one in
 * small steps, setting its light, and giving back what it took.
 */
/**
 * The scenery of each quality as a list of steps, done ahead one at a time or
 * all at once when it is needed. `start(preset)` gives a job: `todo`, the steps,
 * and whatever they make.
 *
 * @template {{ todo: (() => unknown)[] }} Job
 * @param {(preset: any) => Job} start
 */
export function inSteps<Job extends {
    todo: (() => unknown)[];
}>(start: (preset: any) => Job): {
    /** @yields {() => unknown} the next step @returns {Generator<() => unknown, void, unknown>} */
    steps(preset: any): Generator<() => unknown, void, unknown>;
    /** Does what is left and hands the job over: the next time starts anew. @returns {Job} */
    finish(preset: any): Job;
};
/**
 * Frees the graphics memory of `object` and takes it off its parent: its shapes,
 * its instances, what a mesh says to free itself (`userData.free`) and the
 * materials that are its own, with their pictures.
 *
 * @param {any} object nothing happens without one
 * @param {{ has(material: any): boolean }} [shared] the materials that stay, as
 *   they serve more than this object. Without it no material is freed.
 */
export function freeScenery(object: any, shared?: {
    has(material: any): boolean;
}): void;
/**
 * Gives the lights of a scene (`look/lights.js` made them) those of a place.
 *
 * @param {any} scene
 * @param {{ from: number[], sun: any, sky: any, ground: any }} light where the
 *   sun stands, its colour, and the colours of the sky from above and below
 */
export function lightScene(scene: any, { from, sun, sky, ground }: {
    from: number[];
    sun: any;
    sky: any;
    ground: any;
}): void;
