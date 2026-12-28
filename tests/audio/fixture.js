/** A game of two themes and a few sounds, for the tests of the engine's sound. */
import { createSound } from '../../src/audio/sound.js';
import { note, noise, whoosh } from '../../src/audio/steps.js';
import { fakeWindow } from '../../testing/fake-audio.js';

/** Eight bars of notes `[step in the bar, midi]`, each as long as until the next. */
const tuneOf = (bars, steps) => bars.flatMap((bar, i) => bar.map(([step, midi], j) => [i * steps + step, midi, (bar[j + 1]?.[0] ?? steps) - step]));

const TUNE = tuneOf([
  [[0, 72], [4, 74], [8, 76], [12, 79]],
  [[0, 77], [4, 76], [8, 74]],
  [[0, 76], [4, 79], [8, 81], [12, 79]],
  [[0, 74], [8, 74]],
  [[0, 72], [4, 74], [8, 76], [12, 79]],
  [[0, 81], [4, 79], [8, 77]],
  [[0, 76], [4, 74], [8, 72], [12, 74]],
  [[0, 72]],
], 16);
const CHORDS = [[0, 0], [3, 3], [0, 0], [4, 4], [0, 0], [3, 3], [0, 4], [0, 0]];
const LAYERS = { pad: 1, keys: 1, arp: 1, melody: 1, counter: 1, bass: 1, shaker: 1, tick: 1, bell: 1, fill: 1 };
const BAND = { lead: 'marimba', lead2: 'kalimba', keys: 'pizz', arp: 'kalimba', counter: 'clarinet', top: 'celesta', shaker: true, wood: true, pad: true, low: 0.62 };

export const theme = (id, { bpm = 96, tonic = 60, band = BAND, beats = 4, tune = TUNE, chords = CHORDS, ...more } = {}) => ({
  id, tonic, bpm, harmony: 'major', reverb: 0.34, swing: 0, layers: { ...LAYERS }, song: { beats, chords, tune, band }, ...more,
});

export const THEMES = { menu: theme('menu'), place: theme('place', { bpm: 108, tonic: 65 }) };
export const themeForScene = (scene) => (scene in THEMES ? scene : 'menu');
export const VOLUMES = { master: 1, music: 1, sfx: 0.8 };

const tap = (k, rng) => [note('marimba', k(0), 0, 0.1, 0.4, rng)];

export const SOUNDS = {
  tap: { trim: 1, plan: tap },
  button: { trim: 1, plan: tap },
  knock: { trim: 1, by: 'kind', plan: tap },
  undo: { trim: 1, cuts: 'water', plan: (k, rng) => [note('kalimba', k(2), 0, 0.1, 0.4, rng)] },
  win: {
    trim: 1, telling: true, dip: [0.4, 1.5], lead: 0.35,
    plan: (k, rng) => [0, 1, 2, 3].map((s, i) => note('bell', k(s), i * 0.09, 0.2, 0.4, rng)),
  },
  wave: { trim: 1, channel: 'water', plan: () => [whoosh(0, 0.8, 1900, 520, 0.2)] },
  pile: { trim: 1, apart: 0.1, plan: () => [noise(0, 0.05, 1800, 0.2)] },
  hum: { trim: 1, gap: 0.6, plan: tap },
};

/**
 * A sound of this game on a fake window. `music: 0` makes every new source an
 * effect or Pip.
 */
export function setup({ state = 'running', music = 1, sounds = SOUNDS, ...game } = {}) {
  const win = fakeWindow({ state });
  const doc = { hidden: false };
  const clock = { ms: 0 };
  const audio = createSound({
    themes: THEMES, themeForScene, sounds, volumes: VOLUMES, ...game,
    env: { window: win, document: doc, seed: 1, now: () => clock.ms },
  });
  audio.setVolumes({ music });
  const ctx = () => win.contexts[0];
  const sources = () => ctx()?.nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise') ?? [];
  return {
    win,
    doc,
    clock,
    audio,
    ctx,
    sources,
    /** The sources that `action` adds. */
    added(action) {
      const before = sources().length;
      action();
      return sources().slice(before);
    },
    tick: () => { for (const timer of win.intervals) timer.fn(); },
  };
}
