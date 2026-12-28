/** Which turn it is at `t`, and how far in, for turns of `period` seconds that began `offset` before 0. */
export function turnAt(t: any, offset: any, period: any): {
    n: number;
    u: number;
};
/**
 * @template P
 * @param {(marks: ReturnType<typeof sheet>) => P} make adds the pieces
 */
export function drawing<P>(make: (marks: ReturnType<typeof sheet>) => P): {
    parts: P;
    mesh: any;
    array: Float32Array;
    colours: Float32Array;
    done(recoloured?: boolean): void;
    dispose(): void;
};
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
