/**
 * @file Sound effects as *pure plans*: (name, theme, rng, detail) -> a list of
 * steps (steps.js). A game has a book of them, by name; every note of a recipe
 * comes from the pentatonic scale of the theme that is playing, so effects are
 * always in key with the music. `playEffect` turns a plan into Web Audio.
 */

import { midiToFrequency } from './music/theory.js';
import { playVoice, playWhoosh, playPop, playGlide, playNoise, soundingLength } from './music/voices.js';
import { keyNote } from './steps.js';

/**
 * One sound of a game's book. Only `trim` and `plan` make the sound; the rest says
 * how it takes turns (sound.js).
 *
 * @typedef {{
 *   trim: number,
 *   plan: (k: (index: number, octave?: number) => number, rng: () => number, detail: any) => any[],
 *   by?: string,
 *   lead?: number,
 *   telling?: boolean,
 *   dip?: [number, number],
 *   gap?: number,
 *   apart?: number,
 *   channel?: string,
 *   cuts?: string,
 *   call?: (detail: any) => null | ((k: (index: number, octave?: number) => number, rng: () => number) => any[]),
 * }} Sound
 *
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

const atLevel = (step, factor) => (step.type === 'note'
  ? { ...step, vel: step.vel * factor }
  : { ...step, peak: step.peak * factor });

/**
 * Reading a book of sounds.
 *
 * @param {Readonly<Record<string, Sound>>} sounds
 */
export function createEffects(sounds) {
  /** The sound of a name, or null for a name without one. */
  const soundOf = (name) => (Object.prototype.hasOwnProperty.call(sounds, name) ? sounds[name] : null);

  /** The plan for one effect; empty for a name that does not exist. `call: false` leaves its call out. */
  function effectPlan(name, theme, rng, detail = {}, { call = true } = {}) {
    const sound = soundOf(name);
    if (!sound) return [];
    const k = (index, octave) => keyNote(theme, index, octave);
    const plan = sound.plan(k, rng, detail).map((step) => atLevel(step, sound.trim));
    const own = call ? sound.call?.(detail) : null;
    return own ? plan.concat(own(k, rng)) : plan;
  }

  return { soundOf, effectPlan };
}

/** How long one step is heard, in seconds. */
export const stepLength = (step) => (
  step.type === 'note' ? soundingLength(step.voice, step.dur) : step.type === 'pop' ? 0.12 : step.dur);

/** Seconds from the start of a plan until its last step has faded. */
export const planLength = (plan) => plan.reduce((longest, step) => Math.max(longest, step.at + stepLength(step)), 0);

const FLOOR = 0.0001;

/** A struck tone: up in `attack` seconds, then dying away, while its pitch slides `from` -> `to`. */
function playTone(ctx, destination, at, { from, to, dur, peak, wave, attack }) {
  const source = ctx.createOscillator();
  source.type = wave;
  source.frequency.setValueAtTime(from, at);
  if (to !== from) source.frequency.exponentialRampToValueAtTime(to, at + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(FLOOR, at);
  gain.gain.linearRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(FLOOR, at + dur);
  source.connect(gain);
  gain.connect(destination);
  source.start(at);
  source.stop(at + dur + 0.03);
}

/**
 * Schedule a plan on `destination`, starting at `at` on the audio clock.
 * `budget` (a VoiceBudget) keeps a flurry of effects from piling up: each note
 * takes a voice of it, or each step when it says `everyStep`, and what finds none
 * is left out. `important` may take the voices that are held back for it.
 */
export function playEffect(ctx, destination, plan, at, budget = null, important = true) {
  for (const step of plan) {
    const start = at + step.at;
    const takesVoice = step.type === 'note' || budget?.everyStep;
    if (budget && takesVoice && !budget.acquire(start, start + stepLength(step), important)) continue;
    if (step.type === 'noise') playNoise(ctx, destination, start, step.dur, step);
    else if (step.type === 'whoosh') playWhoosh(ctx, destination, start, step.dur, step);
    else if (step.type === 'pop') playPop(ctx, destination, start, step);
    else if (step.type === 'glide') playGlide(ctx, destination, start, step.dur, { ...step, type: step.wave });
    else if (step.type === 'tone') playTone(ctx, destination, start, step);
    else playVoice(ctx, step.voice, destination, step.midi ? midiToFrequency(step.midi) : 0, start, step.dur, step.vel, step);
  }
}
