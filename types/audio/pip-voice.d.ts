/** 'ask' for "?" (also Arabic and full-width), 'cheer' for "!", otherwise 'calm'; an explicit mood wins. */
export function pipMoodFor(text: any, gameMood?: string): any;
/** Semitone offset of the pitch contour at progress p in [0,1]. */
export function contourSemitones(mood: any, p: any): number;
/**
 * Pure plan for one line.
 * @returns {{ mood: string, duration: number, syllables: Array<{at:number,dur:number,freq:number,formant:number,vel:number}> }}
 */
export function planPipLine(text: any, mood?: string): {
    mood: string;
    duration: number;
    syllables: Array<{
        at: number;
        dur: number;
        freq: number;
        formant: number;
        vel: number;
    }>;
};
/** Render a plan: per blip 2 oscillators (triangle + soft octave saw) -> band-pass "vowel" -> envelope -> destination. */
export function playPipPlan(ctx: any, destination: any, plan: any, at: any, peak?: number): void;
export const MAX_SYLLABLES: 16;
export const MIN_GAP_S: 0.8;
/** Decides whether a line may be voiced now: never muted, never overlapping, rate limited. */
export class PipVoiceGate {
    constructor({ minGap }?: {
        minGap?: number;
    });
    minGap: number;
    busyUntil: number;
    /** @returns the plan to play, or null when the line is dropped. `now` is the audio-clock time. */
    request(text: any, mood: any, now: any): {
        mood: string;
        duration: number;
        syllables: Array<{
            at: number;
            dur: number;
            freq: number;
            formant: number;
            vel: number;
        }>;
    };
}
