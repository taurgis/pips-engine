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
/**
 * Snap `index` (in melody-scale space) to the nearest index whose pitch class is a chord tone.
 * Falls back to the original index if no chord tone lies within +-2 scale steps.
 */
export function snapToChord(scaleName: any, tonic: any, index: any, chordNotes: any): any;
/**
 * A motif is a rhythm plus a contour: scale-step offsets relative to the bar's anchor note.
 * Small steps dominate (kids' melodies are singable); one leap at most.
 */
export function makeMotif(rng: any): Readonly<{
    rhythm: any;
    offsets: readonly number[];
}>;
/** Motif transformations used to build phrases from one idea. */
export function transformMotif(motif: any, kind: any): any;
export function pick(rng: any, list: any): any;
export function chance(rng: any, p: any): boolean;
export function clamp(x: any, lo: any, hi: any): any;
export function midiToFrequency(note: any): number;
/** Semitone offsets from the tonic. All are "kid-friendly": no minor-second clusters over the tonic. */
export const SCALES: Readonly<{
    major: readonly number[];
    lydian: readonly number[];
    mixolydian: readonly number[];
    pentatonic: readonly number[];
}>;
export function harmonyTonic(theme: any): any;
