/**
 * Plays one note. `bright` and `detune` default to neutral; callers pass seeded jitter.
 * Returns the approximate sounding length (seconds) so a voice budget can track it.
 */
export function playVoice(ctx: any, name: any, dest: any, freq: any, at: any, dur: any, vel: any, variation: any): any;
/** Upper bound of how long a voice stays audible (used by VoiceBudget). */
export function soundingLength(name: any, dur: any): any;
/** Filtered-noise sweep used for whooshes. */
export function playWhoosh(ctx: any, dest: any, at: any, dur: any, { from, to, peak, q }: {
    from: any;
    to: any;
    peak: any;
    q?: number;
}): void;
/** Soft "pop": a quick falling sine blip. */
export function playPop(ctx: any, dest: any, at: any, { freq, peak }?: {
    freq?: number;
    peak?: number;
}): void;
/** Rising/falling soft glide. */
export function playGlide(ctx: any, dest: any, at: any, dur: any, { from, to, peak, type }: {
    from: any;
    to: any;
    peak?: number;
    type?: string;
}): void;
/** A short click or rattle of band-limited noise, for clockwork sounds. */
export function playNoise(ctx: any, dest: any, at: any, dur: any, { freq, peak }: {
    freq: any;
    peak: any;
}): void;
