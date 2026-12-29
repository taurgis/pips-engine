/**
 * Puts the shared store beside a game's own and does the same things to both, thousands of times:
 * saving, reading, restoring, damaged, half-written and newer texts, a full or a forbidden storage.
 * After every step the answer and every byte in the storage must be the same.
 *
 *   cd <game> && node --import pips-engine/testing/register.mjs <engine>/docs/reference/store/compare.mjs . [steps] [seed] [old]
 *
 * `<game>` is a folder of the game with its packages installed. Without `old` it is the game BEFORE
 * the move, and the other side is the shared store with what `puzzles.mjs` or `sunfair.mjs` says for
 * that game. With `old`, a copy of the game's `store.js` from before the move, the folder is the game
 * AFTER the move and the other side is its own `store.js`, as it ships. The script writes one file
 * there, `src/platform/store-as-it-was.js`: use a copy.
 */
import { join, resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { puzzle } from './puzzles.mjs';
import { checksum, createStore } from '../../../src/platform/store.js';
import { HIDDEN, sunfair } from './sunfair.mjs';

const dir = resolve(process.argv[2]);
const steps = Number(process.argv[3] ?? 20000);
const { name } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
const load = (/** @type {string} */ file) => import(pathToFileURL(join(dir, 'src', file)).href);
const isSunfair = name === 'pips-sunfair';

const before = process.argv[5];
writeFileSync(join(dir, 'src/platform/store-as-it-was.js'),
  `${readFileSync(before ? resolve(before) : join(dir, 'src/platform/store.js'), 'utf8')}\nexport { ${['KEY', 'sanitize', ...(isSunfair ? HIDDEN : [])].join(', ')} };\n`);
const old = await load('platform/store-as-it-was.js');

// The same row of numbers every time, so that a difference can be found again.
let seed = Number(process.argv[4] ?? 7);
const next = () => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return seed / 2 ** 32;
};
const pick = (list) => list[Math.floor(next() * list.length)];
const yes = (chance = 0.5) => next() < chance;
const junk = () => pick([null, 0, -1, 3.7, 1e9, '', 'x', [], {}, true, false, [1, 'a'], undefined, { part: 101 }, { set: 90 }]);

const game = await (isSunfair ? sunfair : puzzle)({ name, old, load, dice: { next, pick, yes, junk } });
if (!game) throw new Error(`No arguments for ${name} here`);
const { options, anySave, extra = (store) => store } = game;
const shared = before ? await load('platform/store.js') : extra(createStore({ key: old.KEY, game: name, ...options }));
const named = 'game' in options ? options.game : name;

/** A text with a sound seal around anything at all, as a damaged or a later game could write it. */
function sealed(data) {
  const text = JSON.stringify(data) ?? 'null';
  const seal = checksum(named === null ? text : `${named}:${text}`);
  return JSON.stringify({ ...(named !== null && { game: named }), version: pick([1, 1, 1, 2]), checksum: seal, data });
}

/** Any one character of a text changed, taken out or put in. */
function flipped(text) {
  const at = Math.floor(next() * text.length);
  return `${text.slice(0, at)}${pick(['', '0', '"', '}', ',', 'x'])}${text.slice(at + pick([0, 1]))}`;
}

function damaged(text) {
  if (!text) return text;
  return pick([
    text.slice(0, Math.floor(next() * text.length)), text.replace(/\d/, '9'), text.replace('pips-', 'pipz-'),
    text.replace('"version":1', '"version":2'), text.replace('pips-', 'pipz-').replace('"version":1', '"version":2'),
    text.replace('"version":1', '"version":0'), 'null', '[]', '5', '{}',
    JSON.stringify({ solved: [1, 2], muted: false, soundChosen: true }), JSON.stringify({ checksum: 'x', solved: [1] }),
    flipped(text), flipped(text),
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
  sealed: (_, state, { odd }) => state.held.set(old.KEY, odd),
  sealedBackup: (_, state, { odd }) => state.held.set(BACKUP, odd),
  restoreSealed: (api, _, { odd }) => api.importSave(odd),
  gone: (_, state) => { state.held.delete(old.KEY); },
  full: (_, state) => { state.full = 'all'; },
  mainFull: (_, state) => { state.full = old.KEY; },
  backupFull: (_, state) => { state.full = BACKUP; },
  off: (_, state) => { state.off = true; },
  fine: (_, state) => Object.assign(state, { off: false, full: '' }) && undefined,
  ...game.doing,
};

const sides = [[old, browser()], [shared, browser()]];
for (let step = 0; step < steps; step += 1) {
  // Half of the steps save or make the browser well again, or nothing is ever stored.
  const doing = yes() ? pick(['save', 'fine']) : pick(Object.keys(DOING));
  const any = anySave();
  const clean = old.sanitize(any);
  const copy = old.exportSave(clean);
  const given = { any, clean, copy, bad: damaged(copy), odd: sealed(yes() ? any : clean) };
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
console.warn(`${name}${before ? ' as built' : ''}: the same in ${steps} steps, seed ${process.argv[4] ?? 7}`, game.seen ?? '');
