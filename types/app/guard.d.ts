/**
 * @file A broken animation or sound never ends a level or stops the game: what
 * throws is reported, so that crash reports still see it, and the game goes on.
 */
/** Throw it again outside the game's own steps. @param {unknown} error */
export function report(error: unknown): void;
/** @param {() => any} action @returns {any} its answer, or nothing when it failed */
export function guard(action: () => any): any;
/** Wait for an animation that may fail or be missing. @param {() => unknown} action */
export function waited(action: () => unknown): Promise<void>;
