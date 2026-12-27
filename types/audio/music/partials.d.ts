/** How much louder or softer the body makes a partial of `hz`. @param {Body} body @param {number} hz */
export function bodyGain(body: Body, hz: number): number;
/**
 * A decaying partial, made with a turning pointer: two multiplications a sample.
 * `t60` is the time in which it falls 60 dB, `rise` the time it takes to speak. `after` is
 * the share of a string's sound that stays behind when the first quick part has gone: the
 * string then swings along the soundboard instead of against it, and hardly loses anything.
 */
export function mode(out: any, sr: any, hz: any, level: any, t60: any, { phase, rise, after }?: {
    phase?: number;
    rise?: number;
    after?: number;
}): void;
/** A short burst of filtered noise: the mallet, the thumb, the hammer or the breath. */
export function knock(out: any, sr: any, rng: any, { hz, q, level, t60, rise }: {
    hz: any;
    q: any;
    level: any;
    t60: any;
    rise?: number;
}): void;
/** One wave of a sum of harmonics, `amps[0]` the lowest. */
export function waveTable(sr: any, hz: any, amps: any): Float32Array<ArrayBuffer>;
/**
 * A blown tone: the two lowest harmonics speak first, the upper ones follow, and
 * a small vibrato starts after a quarter of a second.
 */
export function blown(out: any, sr: any, pitch: any, amps: any, { attack, vibrato, speed, late, hold, phase }: {
    attack: any;
    vibrato: any;
    speed: any;
    late: any;
    hold: any;
    phase?: number;
}): void;
/** Samples in one wave of a table. */
export const TABLE: 2048;
export function thump(body: Body, level: number): any;
/**
 * A body by name, or a game's own: `[Hz, how narrow, dB]` as above.
 */
export type Body = keyof typeof BODIES | ReadonlyArray<ReadonlyArray<number>>;
/**
 * The bodies: `[Hz, how narrow, dB]` for every place where the wood sings along or, below
 * zero, swallows sound. They stay where they are while the string goes up and down, so
 * no two notes have the same colour. The figures are round ones in the range that is
 * measured on such instruments, not one instrument's.
 */
declare const BODIES: Readonly<{
    violin: number[][];
    bass: number[][];
    board: number[][];
}>;
export {};
