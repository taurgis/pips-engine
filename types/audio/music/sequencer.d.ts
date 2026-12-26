export function createSequencer(startTime?: number): {
    step: number;
    nextTime: number;
};
/**
 * One scheduler tick. Calls onStep(step, time) for every step that starts inside
 * [now, now + lookahead), advancing by stepSeconds() after each (so the tempo may
 * change on a bar line). Hidden / not-running / muted sequencers schedule nothing
 * and are left untouched; one that fell > resyncAfter behind (page hidden, OS
 * suspend) resyncs to now + resyncLead instead of firing a catch-up burst.
 * Returns 'skipped' | 'resynced' | 'scheduled'.
 */
export function advanceSequencer(seq: any, now: any, { onStep, stepSeconds, lookahead, hidden, running, muted, resyncAfter, resyncLead, }: {
    onStep: any;
    stepSeconds: any;
    lookahead?: number;
    hidden?: boolean;
    running?: boolean;
    muted?: boolean;
    resyncAfter?: number;
    resyncLead?: number;
}): string;
export const SCHEDULER_INTERVAL_MS: 50;
export const LOOKAHEAD_S: 0.25;
export const RESYNC_AFTER_S: 0.5;
export function stepSecondsFor(bpm: any): number;
/** Bounded polyphony: counts voices still sounding at `at`; refuses when over the cap. */
export class VoiceBudget {
    constructor(cap: any, bonus?: number);
    cap: any;
    bonus: number;
    ends: any[];
    denied: number;
    /** Reserve a voice sounding over [at, end]. Returns false (voice must be skipped) when full. */
    acquire(at: any, end: any, priority?: boolean): boolean;
}
