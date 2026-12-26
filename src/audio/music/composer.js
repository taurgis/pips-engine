// The score of one bar: (theme, seed, bar index) -> note events. A theme with a
// written tune (`song`) is arranged by song.js in phrases of four bars, unless the
// theme says how it is arranged (`arrange`, `ranges`); one without has its music
// made up by generate.js.

import { composeSongBar } from './song.js';
import { composeMadeBar, MADE_STEPS_PER_BAR } from './generate.js';

export { harmonyTonic } from './theory.js';

/** A theme with a tune may be in three quarter time: 12 steps a bar. */
export const stepsPerBar = (theme) => (theme.song ? theme.song.beats * 4 : MADE_STEPS_PER_BAR);

// Layer names double as keys of every theme's `layers` weights.
export const LAYERS = Object.freeze(['pad', 'keys', 'arp', 'melody', 'counter', 'bass', 'shaker', 'tick', 'bell', 'fill']);

/**
 * Compose one bar. Returns { barIndex, phraseIndex, barInPhrase, chord, plan, byStep }
 * where byStep[s] lists the events starting on step s. The same seed gives the
 * same music; cheap enough to call once per bar on the audio scheduler.
 */
export const composeBar = (theme, seed, barIndex, planCache = null) => (theme.song ? composeSongBar : composeMadeBar)(theme, seed, barIndex, planCache);
