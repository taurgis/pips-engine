/**
 * Puts the shared store beside a game's own and does the same things to both, thousands of times:
 * saving, reading, restoring, damaged and half-written texts, a full or a forbidden storage. After
 * every step the answer and every byte in the storage must be the same.
 *
 *   node --import <game>/tests/helpers/register.mjs docs/reference/store/compare.mjs <game> [steps]
 *
 * `<game>` is a folder of the game as it is BEFORE the move, with its packages installed. The script
 * writes one file there, `src/platform/store-as-it-was.js`: use a copy.
 */
import { basename, join, resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createFields, isObject } from './save-fields.js';
import { createStore } from './store.js';

const dir = resolve(process.argv[2]);
const steps = Number(process.argv[3] ?? 20000);
const { name } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
const load = (/** @type {string} */ file) => import(pathToFileURL(join(dir, 'src', file)).href);

writeFileSync(join(dir, 'src/platform/store-as-it-was.js'),
  `${readFileSync(join(dir, 'src/platform/store.js'), 'utf8')}\nexport { KEY, sanitize };\n`);
const old = await load('platform/store-as-it-was.js');
const { FEATS } = await load('core/feats.js');
const { LOCALE_IDS } = await load('i18n/index.js');
const { BREAK_CHOICES, LIMIT_CHOICES } = await load('shared/play-time.js');
const { DEFAULT_VOLUMES, QUALITY_CHOICES } = await load('shared/settings.js');
const campaign = await load('shared/campaign.js');

const fields = createFields({
  volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES, feats: FEATS,
});
const empty = () => old.sanitize({});

/** What each game says to the shared store. Its own fields still come from its own code, here as it was. */
const GAMES = {
  'pips-wind-ups': {
    game: null,
    beforeEnvelopes: (parsed) => Array.isArray(parsed.solved),
    fresh: () => ({ solved: [], feats: [], kept: [], newest: null, halfway: null, mats: empty().mats }),
    fields(raw, was) {
      const solved = fields.levels(raw.solved);
      return {
        solved, feats: fields.feats(raw.feats), kept: Array.isArray(raw.kept) ? fields.levels(raw.kept) : [...solved],
        newest: fields.newest(raw.newest, 'set', campaign.LEVELS_PER_SET), halfway: was.halfway, mats: was.mats, ...fields.settings(raw),
      };
    },
  },
  'pips-fireflies': {
    forCopy: (save) => ({ ...save, halfway: null }),
    fields: (raw, was) => ({ ...journey(raw), halfway: was.halfway, ...fields.settings(raw) }),
  },
  'pips-burrow': {
    fresh: () => ({ ...start(), hills: empty().hills }),
    fields: (raw, was) => ({ ...journey(raw), hills: was.hills, halfway: was.halfway, ...fields.settings(raw) }),
  },
  'pips-penguins': { fields: (raw, was) => ({ ...journey(raw), ...fields.settings(raw), halfway: was.halfway }) },
  'pips-starfish': { fields: (raw, was) => ({ ...journey(raw), ...fields.settings(raw), halfway: was.halfway }) },
};
const start = () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null });
const journey = (raw) => ({
  solved: fields.levels(raw.solved), feats: fields.feats(raw.feats),
  newest: fields.newest(raw.newest, 'part', campaign.LEVELS_PER_PART), help: fields.help(raw.help),
});

const { fields: ownFields, ...own } = GAMES[name] ?? {};
if (!ownFields) throw new Error(`No arguments for ${name} (${basename(dir)}) here`);
const shared = createStore({
  key: old.KEY, game: name, fresh: start, ...own,
  sanitize: (input) => ownFields(isObject(input) ? input : {}, old.sanitize(input)),
});

// The same row of numbers every time, so that a difference can be found again.
let seed = 7;
const next = () => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return seed / 2 ** 32;
};
const pick = (list) => list[Math.floor(next() * list.length)];
const yes = (chance = 0.5) => next() < chance;
const junk = () => pick([null, 0, -1, 3.7, 1e9, '', 'x', [], {}, true, false, [1, 'a'], undefined, { part: 101 }, { set: 90 }]);

const seen = () => pick([{}, junk(), {
  turns: 3, taps: 2, stuck: true, returned: true, step: 9, looks: ['1:0'], walked: true, launches: 2, before: [0],
}]);
const halfway = () => pick([null, junk(), {
  level: 5, of: 'deadbeef', to: '0123abcd', at: 'ab#*', who: 1, moves: [1, 2, -1], made: [{ a: 1, b: 2, pip: 'left' }, { again: true }],
  pip: 'left', taps: [0, 3], wished: true, stuck: true, seen: seen(), lines: [[1, 2, 3, 4]], now: [0], steps: [[-1]],
}, { level: 5, of: 'deadbeef', moves: [{ from: 1, to: 2 }, 'again', { moon: true }, { pop: 3 }], seen: seen() }]);

function anySave() {
  const save = {
    solved: Array.from({ length: Math.floor(next() * 30) }, () => 1 + Math.floor(next() * 220)),
    feats: FEATS.filter(() => yes(0.3)),
    newest: pick([null, { part: 3 }, { set: 2 }, { feat: FEATS[0] }, junk()]),
    help: pick([{}, { wind: 2, BAD: 1, ice: 99 }]),
    kept: pick([undefined, [1, 2, 3], junk()]),
    mats: junk(),
    hills: junk(),
    muted: yes(),
    soundChosen: yes(),
    mix: pick([{ master: 0.3, music: 2, sfx: 0 }, junk()]),
    locale: pick(['nl', 'de', 'zz']),
    localeChosen: yes(0.7),
    quality: pick(['high', 'saver', 'zz']),
    calm: yes(),
    extraClear: yes(),
    readAloud: yes(),
    leftHanded: yes(),
    parental: { limitMin: pick([0, 15, 30, 7]), breakEvery: pick([0, 3, 5, 7]) },
    playToday: { day: '2026-12-28', seconds: 100.5, bonus: 5, levels: 3, sinceBreak: 1 },
    crashReports: yes(),
    crashPromptDismissed: yes(),
    halfway: halfway(),
  };
  for (const field of Object.keys(save)) if (yes(0.08)) save[field] = junk();
  return save;
}

function damaged(text) {
  if (!text) return text;
  return pick([
    text.slice(0, Math.floor(next() * text.length)), text.replace(/\d/, '9'), text.replace('pips-', 'pipz-'),
    text.replace('"version":1', '"version":2'), 'null', '[]', '5', '{}',
    JSON.stringify({ solved: [1, 2], muted: false, soundChosen: true }), JSON.stringify({ checksum: 'x', solved: [1] }),
  ]);
}

/** A browser of its own for each of the two. */
function browser() {
  const held = new Map();
  const state = { held, writes: 0, off: false, full: '' };
  const localStorage = {
    getItem(key) {
      if (state.off) throw new Error('not allowed');
      return held.has(key) ? held.get(key) : null;
    },
    setItem(key, text) {
      if (state.off || state.full === 'all' || state.full === key) throw new Error('full');
      held.set(key, String(text));
      state.writes += 1;
    },
  };
  return { state, window: { localStorage, addEventListener() {} } };
}

const BACKUP = `${old.KEY}.backup`;
const DOING = {
  save: (api, _, { clean }) => api.saveStore(clean),
  saveAny: (api, _, { any }) => api.saveStore(any),
  load: (api) => api.loadStore(),
  stored: (api) => api.readStored(),
  works: (api) => api.storageWorks(),
  copy: (api) => api.exportSave(),
  copyOf: (api, _, { clean }) => api.exportSave(clean),
  restore: (api, _, { copy }) => api.importSave(copy),
  restoreBad: (api, _, { bad }) => api.importSave(bad),
  reset: (api, _, { clean }) => api.resetProgress(clean),
  damage: (_, state, { bad }) => state.held.set(old.KEY, bad),
  damageBackup: (_, state, { bad }) => state.held.set(BACKUP, bad),
  full: (_, state) => { state.full = 'all'; },
  backupFull: (_, state) => { state.full = BACKUP; },
  off: (_, state) => { state.off = true; },
  fine: (_, state) => Object.assign(state, { off: false, full: '' }) && undefined,
};

const sides = [[old, browser()], [shared, browser()]];
for (let step = 0; step < steps; step += 1) {
  // Half of the steps save or make the browser well again, or nothing is ever stored.
  const doing = yes() ? pick(['save', 'fine']) : pick(Object.keys(DOING));
  const any = anySave();
  const clean = old.sanitize(any);
  const copy = old.exportSave(clean);
  const given = { any, clean, copy, bad: damaged(copy) };
  const [was, is] = sides.map(([api, { state, window }]) => {
    globalThis.window = /** @type {any} */ (window);
    const answer = JSON.stringify(DOING[doing](api, state, given));
    return JSON.stringify([answer, [...state.held], state.writes]);
  });
  if (was !== is) {
    console.error(`${name}: step ${step}, ${doing}, differs\nwas ${was}\nis  ${is}`);
    process.exit(1);
  }
}
console.warn(`${name}: the same in ${steps} steps`);
