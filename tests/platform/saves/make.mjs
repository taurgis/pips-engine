/**
 * Writes three saves of one game with that game's OWN store: a fresh one, one halfway and one with
 * everything done. Run it on a game as it is before it takes the shared store:
 *
 *   node --import pips-engine/testing/register.mjs <this file> <folder of the game>
 *
 * with the game as the folder you stand in. No save is taken from a person.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const out = dirname(fileURLToPath(import.meta.url));
const dir = resolve(process.argv[2]);
const name = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name.replace(/^pips-/, '');
const load = (file) => import(pathToFileURL(join(dir, 'src', file)).href);

const held = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (held.has(key) ? held.get(key) : null),
    setItem: (key, text) => held.set(key, String(text)),
  },
  addEventListener() {},
};

const store = await load('platform/store.js');

/** Saves it and writes the text as it now stands in the storage, after checking that nothing was lost. */
function keep(state, save) {
  assert.equal(store.saveStore(save), true);
  assert.deepStrictEqual(store.loadStore(), save, `${name}, ${state}: a field was not kept as given`);
  const [key] = [...held.keys()].filter((k) => !k.endsWith('.backup'));
  writeFileSync(join(out, `${name}-${state}.json`), held.get(key));
}

const choices = {
  muted: false,
  soundChosen: true,
  mix: { master: 0.5, music: 0, sfx: 1 },
  locale: 'nl',
  localeChosen: true,
  quality: 'saver',
  calm: true,
  extraClear: true,
  readAloud: false,
  leftHanded: true,
  parental: { limitMin: 30, breakEvery: 5 },
  playToday: { day: '2026-12-28', seconds: 640, bonus: 15, levels: 4, sinceBreak: 2 },
  crashReports: true,
  crashPromptDismissed: true,
};
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

const HALFWAY = {
  penguins: {
    level: 38, of: '0123abcd', to: '4567cdef', made: [{ a: 1, b: 2 }, { again: true, pip: 'left' }, { a: 7, b: 8, pip: 'right' }],
    pip: 'left', stuck: false, seen: { turns: 2, walked: true, returned: false, step: 1, stuck: 0 },
  },
  starfish: {
    level: 38, of: '0123abcd', moves: [{ from: 1, to: 2 }, 'again', { moon: true }, { pop: 3 }], stuck: true,
    seen: { turns: 2, taps: 5, returned: false, step: 1, stuck: 1 },
  },
  fireflies: {
    level: 38, of: '0123abcd', lines: [[0, 0, 100, 100], [5, 5, 50, -50]], now: [0, 1], steps: [[-2, -2], [0, -2]],
    ahead: [[0, 1]], helped: 1, attempts: 2, seen: { launches: 3, misses: 1, step: 1, oneChange: false, before: [0, 1] },
  },
  burrow: { level: 38, moves: [1, -1, 3], at: 'rmh*#', who: 1, seen: { turns: 1, returned: true, step: 2, looks: ['1:0'] } },
  'wind-ups': { level: 38, taps: [0, 2], wished: true, seen: { stuck: false, slept: true, pointed: false, wished: ['parade'] } },
};

async function puzzle() {
  const { FEATS } = await load('core/feats.js');
  const fresh = store.loadStore();
  keep('fresh', fresh);
  const windUps = name === 'wind-ups';
  const own = {};
  if (windUps) {
    own.mats = [{ cols: 4, rows: 5, toys: [{ kind: 'mouse', at: [0, 0], dir: 'U', color: 1 }, { kind: 'robot', at: [2, 2], dir: 'R', sleep: 1 }] },
      ...fresh.mats.slice(1)];
  }
  if (name === 'burrow') own.hills = [{ rows: ['.rr.', '.mm.'], place: 'meadow', shakes: 0, changed: 2 }, ...fresh.hills.slice(1)];
  const help = windUps ? {} : { help: { together: 2, order: 0 } };
  keep('halfway', {
    ...fresh, ...choices, ...own, ...help, solved: upTo(37), feats: FEATS.slice(0, 1),
    newest: windUps ? { set: 3 } : { part: 3 }, ...(windUps && { kept: [1, 2, 3] }), halfway: HALFWAY[name],
  });
  keep('all', {
    ...fresh, ...choices, ...own, ...help, locale: 'ar', solved: upTo(200), feats: [...FEATS],
    newest: { feat: FEATS[FEATS.length - 1] }, ...(windUps && { kept: upTo(40) }), halfway: null,
  });
}

async function sunfair() {
  const parks = JSON.parse(readFileSync(join(dir, 'tests/app/saves/first-parks.json'), 'utf8'));
  keep('fresh', store.loadStore());
  assert.equal(store.importSave(JSON.stringify(parks)).status, 'ok');
  const some = { ...store.loadStore(), locale: 'nl', localeChosen: true, muted: false, soundChosen: true, calm: false };
  keep('halfway', some);
  const [park] = some.islands.filter(Boolean).map((island) => island.park);
  const photos = (island) => Array.from({ length: 30 }, (_, i) => ({
    id: `photo-${island}-${i}`, day: 1 + i, t: 10 * i, camera: { x: 30.5, y: 40, zoom: 0.5 }, park,
    ...(i % 3 === 0 && { guest: 'mole' }),
  }));
  const first = some.islands.find(Boolean);
  keep('all', { ...some, last: 2, islands: [0, 1, 2].map((i) => ({ ...first, album: photos(i) })) });
}

await (name === 'sunfair' ? sunfair() : puzzle());
console.warn(`${name}: three saves written`);
