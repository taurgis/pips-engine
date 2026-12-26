/**
 * An instrument a game brings: what the entries of `INSTRUMENTS` say, its layers
 * (a list of functions that each add to the samples, see above), how loud a built
 * note plays, its seat (middle and width, -1 left to 1 right), whether it has no
 * pitch, and the live voice of voices.js that plays until it is built.
 *
 * @typedef {{
 *   seconds: number, rate: number, soft?: number, hold?: number, loop?: boolean,
 *   layers: (note: any) => Array<(out: Float32Array, rate: number, random: () => number) => void>,
 *   trim: number, seat: [number, number], unpitched?: boolean, standIn: string,
 * }} Instrument
 */
/**
 * The work for one note. Call `step()` until it returns true; then `data` holds
 * the samples at `sampleRate`, with their peak at 1. `loop` is null, or the
 * stretch in seconds that may repeat for as long as the note is held.
 * @param {string} name
 * @param {number} midi
 * @param {boolean} hard
 * @param {Instrument} [own] a game's instrument of this name
 */
export function noteJob(name: string, midi: number, hard: boolean, own?: Instrument): {
    sampleRate: number;
    loop: number[];
    data: Float32Array | null;
    step(): boolean;
};
/**
 * One note at once, for tests and tools.
 * @param {string} name
 * @param {number} midi
 * @param {boolean} [hard]
 * @param {Instrument} [own] a game's instrument of this name
 */
export function renderNote(name: string, midi: number, hard?: boolean, own?: Instrument): {
    sampleRate: number;
    loop: number[];
    data: Float32Array | null;
    step(): boolean;
};
/**
 * `seconds`: the longest the buffer gets (`soft`: the same for the soft take);
 * `rate`: samples a second. `loop`: the whole buffer repeats without a seam.
 * `hold`: a blown tone of any length; after `HOLD_FROM_S` the buffer repeats a
 * stretch that holds four or five waves of the vibrato.
 */
export const INSTRUMENTS: Readonly<{
    kalimba: Readonly<{
        seconds: 1.2;
        soft: 0.85;
        rate: 24000;
    }>;
    marimba: Readonly<{
        seconds: 0.95;
        soft: 0.65;
        rate: 24000;
    }>;
    celesta: Readonly<{
        seconds: 1.3;
        rate: 24000;
    }>;
    felt: Readonly<{
        seconds: 2.8;
        rate: 16000;
    }>;
    pizz: Readonly<{
        seconds: 0.7;
        rate: 24000;
    }>;
    bass: Readonly<{
        seconds: 0.9;
        rate: 16000;
    }>;
    flute: Readonly<{
        seconds: 1.55;
        rate: 22050;
        hold: 0.8;
    }>;
    clarinet: Readonly<{
        seconds: 1.584;
        rate: 22050;
        hold: 0.834;
    }>;
    organ: Readonly<{
        seconds: 1.584;
        rate: 22050;
        hold: 0.834;
    }>;
    pad: Readonly<{
        seconds: 1.2;
        rate: 16000;
        loop: true;
    }>;
    brush: Readonly<{
        seconds: 0.15;
        rate: 24000;
    }>;
    wood: Readonly<{
        seconds: 0.08;
        rate: 24000;
    }>;
}>;
export function padApart(hz: any): number;
/**
 * An instrument a game brings: what the entries of `INSTRUMENTS` say, its layers
 * (a list of functions that each add to the samples, see above), how loud a built
 * note plays, its seat (middle and width, -1 left to 1 right), whether it has no
 * pitch, and the live voice of voices.js that plays until it is built.
 */
export type Instrument = {
    seconds: number;
    rate: number;
    soft?: number;
    hold?: number;
    loop?: boolean;
    layers: (note: any) => Array<(out: Float32Array, rate: number, random: () => number) => void>;
    trim: number;
    seat: [number, number];
    unpitched?: boolean;
    standIn: string;
};
