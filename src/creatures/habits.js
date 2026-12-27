/**
 * @file What an animal does by itself while it is moved by plain numbers
 * (animals.js): it breathes, blinks and looks about. Each writes into the numbers
 * of this moment, from the time alone, so that a picture can be made of any
 * moment.
 */

import { chance, ease, now } from './motion.js';

/** @typedef {import('./quad-pose.js').Shape} Shape */
/**
 * What a pose is read with. `t`: the time, shifted per animal. `seed`: a number
 * of its own, so that two rabbits do not move together. `calm`: calm motion.
 * `still`: nothing that it does by itself (the balls that measure it).
 * @typedef {{ t: number, seed: number, calm: boolean, still?: boolean }} Moment
 */

/** Eyes that shut for a moment every few seconds. @param {Shape} s @param {Moment} moment */
export function blinkNow(s, { t, seed }) {
  const k = now(t, seed + 11, 3.1, 0.18, 0.85);
  if (k >= 0) s.eyes *= 1 - 0.92 * Math.sin(Math.PI * k);
}

/** What every standing animal does: it breathes. In calm motion that is all. @param {Shape} s @param {Moment} moment */
export function breathe(s, { t, seed }) {
  const b = Math.sin(t * 2.1 + seed * 1.7);
  s.squash -= b * 0.014;
}

/** The head turns to somewhere, stays a while, and comes back. @param {Shape} s @param {Moment} moment */
export function lookAbout(s, { t, seed }, every = 4.3, far = 0.5) {
  const k = now(t, seed, every, 1.8);
  if (k < 0) return;
  const side = chance(seed + 7, Math.floor(t / every + seed * 0.37)) < 0.5 ? -1 : 1;
  s.headYaw += side * far * ease(0, 0.25, k) * (1 - ease(0.75, 1, k));
}
