/** FNV-1a over numbers/strings -> unsigned 32-bit seed. */
export function hashSeed(...parts: any[]): number;
/** mulberry32: tiny, fast, good-enough PRNG. Returns a () => [0,1) function. */
export function mulberry32(seed: any): () => number;
/** MIDI note for scale index `index` (may be negative or exceed the scale length: wraps by octave). */
export function scaleNote(scaleName: any, tonic: any, index: any): any;
/** Scale index whose note is closest to `midi` (ties resolve downwards). */
export function nearestScaleIndex(scaleName: any, tonic: any, midi: any): number;
/** Diatonic triad on 0-based `degree` of a 7-note scale (stacked thirds inside the scale). */
export function triad(scaleName: any, tonic: any, degree: any): any[];
export function midiToFrequency(note: any): number;
/** Semitone offsets from the tonic. All are "kid-friendly": no minor-second clusters over the tonic. */
export const SCALES: Readonly<{
    major: readonly number[];
    lydian: readonly number[];
    mixolydian: readonly number[];
    pentatonic: readonly number[];
}>;
