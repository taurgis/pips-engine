/**
 * Reading a book of sounds.
 *
 * @param {Readonly<Record<string, Sound>>} sounds
 */
export function createEffects(sounds: Readonly<Record<string, Sound>>): {
    soundOf: (name: any) => Sound;
    effectPlan: (name: any, theme: any, rng: any, detail?: {}, { call }?: {
        call?: boolean;
    }) => any[];
};
/**
 * Schedule a plan on `destination`, starting at `at` on the audio clock.
 * `budget` (a VoiceBudget) keeps a flurry of effects from piling up: each note
 * takes a voice of it, or each step when it says `everyStep`, and what finds none
 * is left out. `important` may take the voices that are held back for it.
 */
export function playEffect(ctx: any, destination: any, plan: any, at: any, budget?: any, important?: boolean): void;
export function stepLength(step: any): any;
export function planLength(plan: any): any;
/**
 * `by`: the field of `detail` that makes two calls two different sounds. `lead`:
 * seconds later than asked. `telling`: it says what happened, so Pip does not talk
 * through it. `dip`: how far the music steps back, and for how long (s). `gap`:
 * the same one again within this many seconds is dropped (0.05). `apart`: two of
 * them play at least this far apart, one after the other. `channel`: one sound at
 * a time on it, a new one ends the one before and is never dropped as a double.
 * `cuts`: ends what is on that channel. `call`: a voice of its own on top, for who
 * `detail` names; `trim` does not turn it, and sound.js leaves it out when another
 * call came just before.
 */
export type Sound = {
    trim: number;
    plan: (k: (index: number, octave?: number) => number, rng: () => number, detail: any) => any[];
    by?: string;
    lead?: number;
    telling?: boolean;
    dip?: [number, number];
    gap?: number;
    apart?: number;
    channel?: string;
    cuts?: string;
    call?: (detail: any) => null | ((k: (index: number, octave?: number) => number, rng: () => number) => any[]);
};
