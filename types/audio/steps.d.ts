/** Note `index` of the major pentatonic scale in the theme's key; index 0 lies around C5. */
export function keyNote(theme: any, index: any, octaveShift?: number): any;
export function keyHz(theme: any, index: any, octaveShift?: number): number;
export function note(voice: any, midi: any, at: any, dur: any, vel: any, rng: any): {
    type: string;
    voice: any;
    midi: any;
    at: any;
    dur: any;
    vel: any;
    detune: number;
    bright: number;
};
export function noise(at: any, dur: any, freq: any, peak: any): {
    type: string;
    at: any;
    dur: any;
    freq: any;
    peak: any;
};
export function pop(at: any, freq: any, peak: any): {
    type: string;
    at: any;
    freq: any;
    peak: any;
};
export function glide(at: any, dur: any, from: any, to: any, peak: any, wave?: string): {
    type: string;
    at: any;
    dur: any;
    from: any;
    to: any;
    peak: any;
    wave: string;
};
export function whoosh(at: any, dur: any, from: any, to: any, peak: any, q?: number): {
    type: string;
    at: any;
    dur: any;
    from: any;
    to: any;
    peak: any;
    q: number;
};
export function tone(at: any, dur: any, from: any, to: any, peak: any, wave?: string, attack?: number): {
    type: string;
    at: any;
    dur: any;
    from: any;
    to: any;
    peak: any;
    wave: string;
    attack: number;
};
export function bubble(at: any, freq: any, peak: any): {
    type: string;
    at: any;
    dur: any;
    from: any;
    to: any;
    peak: any;
    wave: string;
    attack: number;
};
export function bubbles(rng: any, { at, count, gap, freq, rise, peak }: {
    at: any;
    count: any;
    gap: any;
    freq: any;
    rise?: number;
    peak: any;
}): {
    type: string;
    at: any;
    dur: any;
    from: any;
    to: any;
    peak: any;
    wave: string;
    attack: number;
}[];
