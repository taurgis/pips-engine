/** Which turn it is at `t`, and how far in, for turns of `period` seconds that began `offset` before 0. */
export function turnAt(t: any, offset: any, period: any): {
    n: number;
    u: number;
};
/**
 * @template P
 * @param {(marks: ReturnType<typeof sheet>) => P} make adds the pieces
 * @param {object} [how]
 * @param {number} [how.opacity] below 1: the drawing lets what is behind it through
 */
export function drawing<P>(make: (marks: ReturnType<typeof sheet>) => P, { opacity }?: {
    opacity?: number;
}): {
    parts: P;
    mesh: any;
    array: Float32Array;
    colours: Float32Array;
    done(recoloured?: boolean): void;
    dispose(): void;
};
/**
 * A drawing whose whole picture follows from the time.
 * @param {ReturnType<typeof drawing>} drawn
 * @param {(t: number, calm: boolean) => void} paint draws it at `t` seconds, at rest in calm motion
 * @returns {LifeThing}
 */
export function moving(drawn: ReturnType<typeof drawing>, paint: (t: number, calm: boolean) => void): LifeThing;
export function chance(seed: any, i: any, n?: number): number;
export type LifeThing = {
    /**
     * the drawing, for the game to place
     */
    object: Mesh;
    /**
     * the picture at `t` seconds; whether it changed
     */
    update: (t: number, calm?: boolean) => boolean;
    /**
     * frees it
     */
    dispose: () => void;
};
import { sheet } from './sheet.js';
