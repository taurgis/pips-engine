/**
 * Reading a book of sounds.
 *
 * @param {Readonly<Record<string, Sound>>} sounds
 */
export function createEffects(sounds: Readonly<Record<string, Sound>>): {
    soundOf: (name: any) => Sound;
    effectPlan: (name: any, theme: any, rng: any, detail?: {}) => any[];
};
/** Seconds from the start of a plan until its last step has faded. */
export function planLength(plan: any): any;
/**
 * Schedule a plan on `destination`, starting at `at` on the audio clock.
 * `budget` (a VoiceBudget) keeps a flurry of effects from piling up.
 */
export function playEffect(ctx: any, destination: any, plan: any, at: any, budget?: any): void;
/**
 * `by`: the field of `detail` that makes two calls two different sounds. `lead`:
 * seconds later than asked. `telling`: it says what happened, so Pip does not talk
 * through it. `dip`: how far the music steps back, and for how long (s). `gap`:
 * the same one again within this many seconds is dropped (0.05). `apart`: two of
 * them play at least this far apart, one after the other. `channel`: one sound at
 * a time on it, a new one ends the one before and is never dropped as a double.
 * `cuts`: ends what is on that channel.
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
};
