/**
 * @file Work done ahead, one small step at a time: the shader programs that will
 * draw a level, so that no tap has to wait for them.
 */
/**
 * Makes the shader programs of everything under an object, one material a step.
 *
 * @param {{ renderer?: any, camera: any, scene: any }} engine
 * @param {{ safely(name: string, run: () => void): unknown }} guard of `guard.js`
 * @returns {(object: any) => (() => void)[]}
 */
export function compiler(engine: {
    renderer?: any;
    camera: any;
    scene: any;
}, { safely }: {
    safely(name: string, run: () => void): unknown;
}): (object: any) => (() => void)[];
/**
 * `count` steps that between them do what `make` lists, one thing each. `make`
 * is asked at the first step, when what it reads is there, and again at the next
 * as long as it gives no list.
 *
 * @param {number} count
 * @param {() => (() => void)[] | null | undefined} make
 * @yields {() => void} the next step
 * @returns {Generator<() => void, void, unknown>}
 */
export function oneAStep(count: number, make: () => (() => void)[] | null | undefined): Generator<() => void, void, unknown>;
