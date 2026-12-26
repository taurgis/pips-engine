/** @internal Phrase-level plan: every choice that stays constant for 8 bars. Pure; `composeMadeBar` keeps the last few. */
export function planPhrase(theme: any, seed: any, phraseIndex: any): Readonly<{
    phraseIndex: any;
    role: string;
    progression: any;
    lead: any;
    arp: any;
    arpPattern: any;
    bassPattern: any;
    percPattern: any;
    motifA: Readonly<{
        rhythm: any;
        offsets: readonly number[];
    }>;
    motifB: Readonly<{
        rhythm: any;
        offsets: readonly number[];
    }>;
    bellOnTop: boolean;
    fillKind: any;
    transposeSecond: any;
    leadOctaveJitter: 0 | 12;
    noteSeed: number;
}>;
/**
 * Compose one bar, in the shape composeSongBar gives: { barIndex, phraseIndex,
 * barInPhrase, chord, plan, byStep }. Cheap enough to call once per bar on the
 * audio scheduler.
 */
export function composeMadeBar(theme: any, seed: any, barIndex: any, planCache?: any): {
    barIndex: any;
    phraseIndex: number;
    barInPhrase: number;
    chord: {
        degree: any;
        root: any;
        tones: any[];
    };
    plan: any;
    byStep: any[][];
};
/** A phrase of four bars swells to its third bar and breathes out; `along` is how far the bar is. */
export function madeSwell(barInPhrase: any, along: any): number;
/** How hard a made-up note is played, from what was composed: the tune swells, and its high notes sing a little more. */
export function madeTouch(event: any, composed: any, swell: any): number;
export const MADE_STEPS_PER_BAR: 16;
