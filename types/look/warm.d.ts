/**
 * @file Getting ready ahead, so that the first picture of a level has nothing left to
 * make: a queue of small steps behind the start screen, and the draw of one part into
 * a single pixel. Shadows, buffers and much of a program are only made at a draw, and
 * a draw of nothing makes nothing ready, so what is hidden or empty is shown for that
 * one draw: a figure that the level still has to bring, a line that nobody has drawn.
 */
/** @param {any} renderer @param {any} scene @param {any} camera @param {any} part in the scene */
export function warmDraw(renderer: any, scene: any, camera: any, part: any): void;
/**
 * Runs the steps of `plan` one by one, with time for the page between them. `stop`
 * ends it at the next step, for good as far as `start` goes: a timer that calls
 * `start` after the child has tapped Play sets nothing off. `resume` goes on where
 * it stopped, and `first` puts steps before those that are left.
 *
 * @param {() => Iterable<() => unknown>} plan the steps, asked for when it starts.
 *   A step that returns a promise is waited for.
 * @param {{ gap?: number, budget?: number }} [options] ms of rest between steps, and
 *   the ms of work a rest may follow (0: a rest before every step)
 */
export function createWarmUp(plan: () => Iterable<() => unknown>, { gap, budget }?: {
    gap?: number;
    budget?: number;
}): {
    /** @returns {Promise<void>} when the last step is done, or at the step after `stop` */
    start: () => Promise<void>;
    /** After `stop`: the steps that are left. @returns {Promise<void>} */
    resume(): Promise<void>;
    /** @param {Iterable<() => unknown>} more steps to run before the rest */
    first(more: Iterable<() => unknown>): void;
    stop(): void;
};
