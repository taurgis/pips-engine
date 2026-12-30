/**
 * @file How the effects of a game take turns, as their book says (effects.js): the
 * same one twice at once is left out, some play apart or one at a time on a
 * channel, and those that tell something are remembered until they have ended.
 */

import { planLength, playEffect } from './effects.js';

const SAME_SOUND_GAP_S = 0.05; // the same note twice at once would only cancel or clip
/** A call (effects.js) this soon after another would talk over it, and is left out. */
const CALL_GAP_S = 0.25;
/** How fast a sound on a channel of one fades when the next one ends it (a time constant, in seconds). */
const CHANNEL_FADE_S = 0.06;

/**
 * @param {{
 *   context: () => any,
 *   output: () => any,
 *   book: ReturnType<typeof import('./effects.js').createEffects>,
 *   theme: () => any,
 *   rng: () => number,
 *   budget: any,
 *   dip: (to: [number, number]) => void,
 * }} sound `context` and `output`: the AudioContext and where effects go; `book`:
 *   the game's sounds; `theme`: the one that is playing; `budget`: the voices of
 *   the effects; `dip`: the music steps back
 */
export function createEffectTurns({ context, output, book: { soundOf, effectPlan }, theme, rng, budget, dip }) {
  const lastPlayed = new Map();
  /** When the last of each sound that plays apart starts. */
  const lastStart = new Map();
  /** The gain that the sound now on each channel goes through. */
  const channels = new Map();
  let calledAt = -Infinity;
  /** The audio clock at which the last effect that tells something ends. */
  let tellingUntil = 0;

  /** End the sound that is on a channel, without a click. */
  function cut(channel) {
    channels.get(channel)?.gain.setTargetAtTime(0, context().currentTime, CHANNEL_FADE_S);
    channels.delete(channel);
  }

  /** Where an effect plays: one on a channel gets a gain of its own, so that it can be cut off. */
  function outputFor(sound) {
    if (!sound.channel) return output();
    cut(sound.channel);
    const gain = context().createGain();
    gain.connect(output());
    channels.set(sound.channel, gain);
    return gain;
  }

  return {
    cut,
    telling: () => tellingUntil,
    /** Forget the channels, when the context goes. */
    clear: () => channels.clear(),
    /**
     * One effect, `lead` seconds from now. Says in how many seconds it has ended,
     * or null when it was left out.
     */
    play(name, detail, lead) {
      const sound = soundOf(name);
      const at = context().currentTime;
      const key = sound.by ? `${name}-${detail[sound.by] ?? ''}` : name;
      // A channel's next sound is never the same one twice: it ends the one before.
      if (!sound.channel && at - (lastPlayed.get(key) ?? -Infinity) < (sound.gap ?? SAME_SOUND_GAP_S)) return null;
      lastPlayed.set(key, at);
      let start = at + lead + (sound.lead ?? 0);
      if (sound.apart) {
        start = Math.max(start, (lastStart.get(name) ?? -Infinity) + sound.apart);
        lastStart.set(name, start);
      }
      const call = Boolean(sound.call?.(detail)) && at - calledAt >= CALL_GAP_S;
      if (call) calledAt = at;
      const plan = effectPlan(name, theme(), rng, detail, { call });
      playEffect(context(), outputFor(sound), plan, start, budget);
      if (sound.telling) tellingUntil = Math.max(tellingUntil, start + planLength(plan));
      if (sound.dip) dip(sound.dip);
      return start - at + planLength(plan);
    },
  };
}
