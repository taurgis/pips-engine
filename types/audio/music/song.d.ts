/** A clarinet or a felt piano takes a high tune an octave down. */
export function octaveFor(theme: any, instrument: any): 0 | -12;
/**
 * Every part and instrument of a theme with the lowest and highest note it can
 * get, the most audible first: `[voice, layer, low, high]`. bank.js builds these.
 */
export function songRanges(theme: any): any;
/**
 * What one bar of a phrase knows, and `put`, the only way a note gets into it. A game with an arrangement
 * of its own (`theme.arrange`) builds its bars with this too.
 *
 * @param {any} phraseCtx `theme`, `seed`, `index` and `phrase` of the phrase, its `part` (with `gain`), the
 *   line `before` it, `up` (semitones) and `base` (the MIDI note of the key)
 * @param {number} bar which of its four
 */
export function openBar(phraseCtx: any, bar: number): any;
/** composeBar for a theme with a song. */
export function composeSongBar(theme: any, seed: any, barIndex: any, planCache?: any): {
    barIndex: any;
    phraseIndex: number;
    barInPhrase: number;
    chord: {
        degree: any;
        root: any;
        tones: any[];
    };
    plan: any;
    byStep: any;
};
/** The step on which the second chord of a bar comes in. */
export const HALF: 8;
export function fold(note: any, low: any, high: any): any;
