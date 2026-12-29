/** The rules for sound that the kit gives a game, tried on the engine's own made-up game. */
import { songRules, instrumentRules, turnRules, expressRules, stayingAliveRules } from '../../testing/sound-rules.js';
import { createSound } from '../../src/audio/sound.js';
import { createEffects } from '../../src/audio/effects.js';
import { theme, VOLUMES, SOUNDS } from '../audio/fixture.js';

/** A tune that keeps every rule for a line, which the fixture's own does not have to. */
const TUNE = [
  [[0, 72], [4, 74], [8, 76], [12, 79]],
  [[0, 81], [4, 79], [8, 77]],
  [[0, 76], [4, 77], [8, 79], [12, 76]],
  [[0, 74], [8, 74]],
  [[0, 72], [4, 74], [8, 76], [12, 79]],
  [[0, 81], [4, 79], [8, 77]],
  [[0, 76], [4, 74], [8, 74], [12, 71]],
  [[0, 72]],
].flatMap((bar, i) => bar.map(([step, midi], j) => [i * 16 + step, midi, (bar[j + 1]?.[0] ?? 16) - step]));

/** A place with the same tune, `up` semitones higher. */
const place = (id, up, bpm) => theme(id, { tune: TUNE.map(([step, midi, length]) => [step, midi + up, length]), tonic: 60 + up, bpm });
const THEMES = { menu: theme('menu', { tune: TUNE }), place: place('place', 5, 108), hill: place('hill', -3, 90) };
const themeForScene = (scene) => (scene in THEMES ? scene : 'menu');

const createAudio = (env) => createSound({ themes: THEMES, themeForScene, sounds: SOUNDS, volumes: VOLUMES, env });

songRules({ themes: THEMES, createAudio, broken: 2, changes: ['place', 'hill'], starts: [16, 32], restart: [['menu', true]] });
instrumentRules({ themes: THEMES, createAudio, moving: [['tap'], ['wave'], ['tap']] });
turnRules({
  createAudio, effectPlan: createEffects(SOUNDS).effectPlan, themes: THEMES, effects: ['win'], after: 'win', quiet: ['tap'],
  lines: { short: 'Daar ligt iets voor.', long: 'Hallo daar, kijk eens goed wie er eerst mag!', read: 'Tik op een speeltje.' },
});
expressRules({ themes: THEMES, always: ['kalimba', 'pizz'] });
stayingAliveRules({ createAudio, sounds: ['tap', 'knock', 'wave', 'win'], one: 'win', line: 'Kijk goed wie eerst gaat.' });
