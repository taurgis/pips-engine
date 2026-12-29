/**
 * The saves in `saves/` were written by the games with their own stores (`saves/make.mjs`). The shared
 * store reads each and writes it back as the same text, to the byte.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createFields, isObject } from '../../src/platform/save-fields.js';
import { createStore } from '../../src/platform/store.js';
import { fakeStore } from './fake-store.js';

const dir = new URL('saves/', import.meta.url);
const settings = {
  volumes: { master: 1, music: 1, sfx: 0.8 },
  locales: ['id', 'de', 'en', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'tr', 'ru', 'ar', 'hi', 'zh-Hans', 'ja', 'ko'],
  qualities: ['auto', 'high', 'balanced', 'saver'],
  limits: [0, 15, 30, 45, 60],
  breaks: [0, 3, 5, 10],
};
const FEATS = {
  burrow: ['shortest', 'own', 'reopen', 'double', 'look', 'crowd', 'straight', 'onward'],
  fireflies: ['flash', 'own', 'short', 'crowd', 'together', 'change', 'first', 'again'],
  penguins: ['shortest', 'own', 'chain', 'crowd', 'double', 'pip', 'straight', 'onward'],
  starfish: ['shortest', 'own', 'moon', 'wake', 'crowd', 'double', 'straight', 'onward'],
  'wind-ups': ['own', 'jack', 'hush', 'parade', 'wish', 'plan', 'think', 'again'],
};

/** The order of the fields of each game. What is the game's own (a half-played level, mats, hills) goes through as it is. */
function puzzle(game) {
  const fields = createFields({ ...settings, feats: FEATS[game] });
  const journey = (raw) => ({
    solved: fields.levels(raw.solved), feats: fields.feats(raw.feats), newest: fields.newest(raw.newest, 'part', 10), help: fields.help(raw.help),
  });
  const own = {
    burrow: (raw) => ({ ...journey(raw), hills: raw.hills, halfway: raw.halfway ?? null, ...fields.settings(raw) }),
    fireflies: (raw) => ({ ...journey(raw), halfway: raw.halfway ?? null, ...fields.settings(raw) }),
    penguins: (raw) => ({ ...journey(raw), ...fields.settings(raw), halfway: raw.halfway ?? null }),
    starfish: (raw) => ({ ...journey(raw), ...fields.settings(raw), halfway: raw.halfway ?? null }),
    'wind-ups': (raw) => ({
      solved: fields.levels(raw.solved), feats: fields.feats(raw.feats), kept: fields.levels(raw.kept), newest: fields.newest(raw.newest, 'set', 8),
      halfway: raw.halfway ?? null, mats: raw.mats, ...fields.settings(raw),
    }),
  }[game];
  return {
    key: `pip-${game}.v1`,
    game: game === 'wind-ups' ? null : `pips-${game}`,
    sanitize: (input) => own(isObject(input) ? input : {}),
    fresh: () => ({ solved: [] }),
  };
}

/** Sunfair's save is wholly its own: here only the seal and the form of the text are checked. */
const sunfair = { key: 'pip-sunfair.v1', game: 'pips-sunfair', sanitize: (input) => /** @type {any} */ (input), fresh: () => ({}), keepNewer: true, remember: 3 };

const files = readdirSync(dir).filter((file) => file.endsWith('.json'));

test('every game has a fresh save, one halfway and one with everything done', () => {
  for (const game of [...Object.keys(FEATS), 'sunfair']) {
    for (const state of ['fresh', 'halfway', 'all']) assert.ok(files.includes(`${game}-${state}.json`), `${game}-${state}`);
  }
});

for (const file of files) {
  test(`${file} is read and written back as the same text`, () => {
    const game = file.replace(/-(fresh|halfway|all)\.json$/, '');
    const options = game === 'sunfair' ? sunfair : puzzle(game);
    const text = readFileSync(new URL(file, dir), 'utf8');
    const storage = fakeStore({ [options.key]: text });
    const store = createStore(options);
    const save = store.loadStore();
    // A save that was not trusted would come back as a fresh one and could still be the same text.
    assert.notEqual(store.readStored().save, null);
    assert.equal(store.saveStore(save), true);
    assert.equal(storage.map.get(options.key), text);
    assert.equal(storage.map.get(`${options.key}.backup`), text);
    assert.equal(store.exportSave(), text);
    assert.deepEqual(store.importSave(text).status, 'ok');
    assert.equal(storage.map.get(options.key), text);
  });
}
