import test from 'node:test';
import assert from 'node:assert/strict';
import { createFields, isObject } from '../../src/platform/save-fields.js';
import { localDay } from '../../src/platform/play-time.js';
import { checksum, createStore } from '../../src/platform/store.js';
import { fakeStore } from './fake-store.js';

const KEY = 'pip-kites.v1';
const BACKUP = 'pip-kites.v1.backup';
/** What the other Pip games keep on the same origin. */
const OTHERS = {
  'pip-pocket-forts.v2': '{"version":2,"checksum":"x","data":{"beaten":[1,2]}}',
  'pip-wind-ups.v1': '{"version":1,"checksum":"580002d2","data":{"solved":[1,2,3,9]}}',
  'pip-penguins.v1.backup': '{"game":"pips-penguins","version":1,"checksum":"x","data":{"solved":[1]}}',
};

const fields = createFields({
  volumes: { master: 1, music: 1, sfx: 0.8 }, locales: ['en', 'nl'], qualities: ['auto', 'saver'],
  limits: [0, 15, 30], breaks: [0, 3, 5], feats: ['own', 'shortest'],
});

/** A game of this test's own, put together as a game does it. */
function sanitize(input) {
  const raw = isObject(input) ? input : {};
  return {
    solved: fields.levels(raw.solved), feats: fields.feats(raw.feats), newest: fields.newest(raw.newest, 'part', 10),
    help: fields.help(raw.help), ...fields.settings(raw), halfway: isObject(raw.halfway) ? { level: raw.halfway.level } : null,
  };
}

/** @param {object} [more] what differs from the plain game */
const store = (more) => createStore({
  key: KEY, game: 'pips-kites', sanitize, fresh: () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null }), ...more,
});

const solved = (api, list) => ({ ...api.loadStore(), solved: list });
const envelopeOf = (data, game = 'pips-kites', version = 1) => JSON.stringify({
  game, version, checksum: checksum(`${game}:${JSON.stringify(data)}`), data,
});

test('the check is FNV-1a', () => {
  assert.equal(checksum(''), '811c9dc5');
  assert.equal(checksum('a'), 'e40c292c');
  assert.equal(checksum('foobar'), 'bf9cf968');
});

test('a missing save gives a fresh one and writes nothing', () => {
  const storage = fakeStore();
  const api = store();
  assert.deepEqual(api.loadStore(), sanitize({}));
  assert.deepEqual(api.readStored(), { text: null, save: null });
  assert.equal(storage.map.size, 0);
});

test('a save holds the name of its game, the version and a check of the data', () => {
  const storage = fakeStore();
  const api = store();
  assert.equal(api.saveStore(solved(api, [1, 2])), true);
  const text = storage.map.get(KEY);
  assert.equal(text, envelopeOf(sanitize({ solved: [1, 2] })));
  assert.deepEqual(api.readStored(), { text, save: sanitize({ solved: [1, 2] }) });
});

test('a half-written save loads the backup, and saving again keeps that backup', () => {
  const storage = fakeStore();
  const api = store();
  api.saveStore(solved(api, [1]));
  api.saveStore(solved(api, [1, 2]));
  const backup = storage.map.get(BACKUP);
  storage.map.set(KEY, storage.map.get(KEY).slice(0, 40));

  assert.deepEqual(api.loadStore().solved, [1]);
  assert.equal(storage.map.get(BACKUP), backup, 'loading writes nothing');
  api.saveStore(solved(api, [1, 3]));
  assert.equal(storage.map.get(BACKUP), backup, 'the damaged save did not replace the backup');
  assert.deepEqual(api.loadStore().solved, [1, 3]);
});

test('a changed, foreign or unsealed text is not trusted', () => {
  const storage = fakeStore();
  const api = store();
  api.saveStore(solved(api, [1]));
  const envelope = JSON.parse(storage.map.get(KEY));
  for (const damaged of [
    { ...envelope, data: { ...envelope.data, solved: [1, 2, 3] } },
    { ...envelope, version: 2 },
    { ...envelope, game: 'pips-wind-ups' },
    { ...envelope, data: null },
    { solved: [1, 2] },
    JSON.parse(envelopeOf(envelope.data, 'pips-penguins')),
  ]) {
    storage.map.set(KEY, JSON.stringify(damaged));
    assert.deepEqual(api.loadStore().solved, [], JSON.stringify(damaged).slice(0, 60));
    assert.equal(api.importSave(JSON.stringify(damaged)).status, 'invalid');
  }
});

test('junk in both places gives a fresh save and never throws', () => {
  for (const junk of ['}{', 'null', '42', '"text"', '[1,2]', '{}', '']) {
    fakeStore({ [KEY]: junk, [BACKUP]: junk });
    assert.deepEqual(store().loadStore().solved, [], junk);
  }
});

test('a sound seal around what the game cannot read counts as damaged', () => {
  const storage = fakeStore({ [KEY]: envelopeOf({ solved: [1], bad: true }), [BACKUP]: envelopeOf(sanitize({ solved: [2] })) });
  const api = store({ sanitize: (input) => { if (isObject(input) && input.bad) throw new Error('no'); return sanitize(input); } });
  assert.deepEqual(api.loadStore().solved, [2]);
  assert.equal(storage.touched.has(BACKUP), true);
});

test('a missing save with a backup loads the backup, also after asking whether storage works', () => {
  const storage = fakeStore();
  const api = store();
  api.saveStore(solved(api, [4]));
  api.saveStore(solved(api, [4, 5]));
  storage.map.delete(KEY);
  assert.equal(api.storageWorks(), true);
  assert.deepEqual(api.loadStore().solved, [4]);
  api.saveStore({ ...api.loadStore(), calm: true });
  assert.deepEqual(JSON.parse(storage.map.get(BACKUP)).data.solved, [4], 'the next write keeps the progress');
});

test('a browser that blocks storage still plays, and export holds this visit', () => {
  const storage = fakeStore();
  storage.blocked = true;
  const api = store();
  assert.deepEqual(api.loadStore().solved, []);
  assert.equal(api.saveStore(solved(api, [1, 2])), false);
  assert.equal(api.storageWorks(), false);
  const text = api.exportSave();
  fakeStore();
  assert.deepEqual(store().importSave(text).save.solved, [1, 2]);
});

test('a full storage keeps the previous save, and no room for the backup does not stop a save', () => {
  const storage = fakeStore();
  const api = store();
  api.saveStore(solved(api, [1]));
  storage.failWrites = true;
  assert.equal(api.saveStore(solved(api, [1, 2])), false);
  assert.deepEqual(api.loadStore().solved, [1]);
  storage.failWrites = false;
  const set = storage.setItem;
  storage.setItem = (key, value) => {
    if (key === BACKUP) throw new Error('QuotaExceededError');
    set(key, value);
  };
  assert.equal(api.saveStore(solved(api, [1, 2])), true);
  assert.deepEqual(api.loadStore().solved, [1, 2]);
});

test('the store says whether the browser keeps the progress, and asking changes nothing', () => {
  const storage = fakeStore();
  const api = store();
  assert.equal(api.storageWorks(), true);
  api.saveStore(solved(api, [1]));
  const kept = storage.map.get(KEY);
  assert.equal(api.storageWorks(), true);
  assert.equal(storage.map.get(KEY), kept);
  storage.map.set(KEY, 'half a te');
  assert.equal(api.storageWorks(), true);
  assert.equal(storage.map.get(KEY), 'half a te', 'also a damaged text stays as it is');
  storage.map.set(KEY, kept);
  storage.failWrites = true;
  assert.equal(api.storageWorks(), false);
  api.saveStore(solved(api, [1, 2]));
  storage.failWrites = false;
  assert.equal(api.storageWorks(), false, 'the last write failed');
  api.saveStore(solved(api, [1, 2]));
  assert.equal(api.storageWorks(), true);
});

test('a copy that the browser will not store is not reported as restored', () => {
  fakeStore();
  const copy = store().exportSave(sanitize({ solved: [5, 6] }));
  const storage = fakeStore();
  const api = store();
  api.saveStore(solved(api, [1]));
  storage.failWrites = true;
  assert.deepEqual(api.importSave(copy), { status: 'storage_failed' });
  assert.deepEqual(api.loadStore().solved, [1]);
  assert.deepEqual(JSON.parse(api.exportSave()).data.solved, [1], 'the refused copy is not this visit’s progress');
});

test('export and import make a round trip, and other text changes nothing', () => {
  fakeStore();
  const text = store().exportSave(sanitize({ solved: [1, 2] }));
  const storage = fakeStore();
  const api = store();
  for (const wrong of ['', 'not json', '{"solved":', OTHERS['pip-pocket-forts.v2']]) {
    assert.deepEqual(api.importSave(wrong), { status: 'invalid' }, wrong);
  }
  assert.equal(storage.map.size, 0);
  assert.deepEqual(api.importSave(`  ${text}\n`).save.solved, [1, 2]);
  assert.deepEqual(api.loadStore().solved, [1, 2]);
});

test('an import never switches crash reports on', () => {
  fakeStore();
  const yes = store().exportSave(sanitize({ crashReports: true }));
  fakeStore();
  const api = store();
  assert.equal(api.importSave(yes).save.crashReports, false);
  api.saveStore({ ...api.loadStore(), crashReports: true });
  assert.equal(api.importSave(yes).save.crashReports, true, 'a yes on this device stays');
});

test('starting again empties the fields of `fresh` and keeps the rest', () => {
  fakeStore();
  const api = store();
  const next = api.resetProgress(sanitize({ solved: [1, 2], feats: ['own'], newest: { part: 1 }, help: { wind: 2 }, leftHanded: true }));
  assert.deepEqual([next.solved, next.feats, next.newest, next.help, next.leftHanded], [[], [], null, {}, true]);
  assert.deepEqual(api.loadStore(), next);
});

test('only the key and its backup are ever touched', () => {
  const storage = fakeStore(OTHERS);
  const api = store();
  api.loadStore();
  api.storageWorks();
  api.saveStore(solved(api, [1]));
  api.saveStore(solved(api, [1, 2]));
  api.importSave(api.exportSave());
  api.resetProgress(api.loadStore());
  storage.map.set(KEY, 'damaged');
  api.loadStore();
  api.readBoth();
  assert.deepEqual([...storage.touched].sort(), [KEY, BACKUP]);
  for (const [key, value] of Object.entries(OTHERS)) assert.equal(storage.map.get(key), value, key);
});

test('a write in another tab, and a page that comes back, are noticed', () => {
  const storage = fakeStore();
  let written = 0;
  store().watchStore(() => { written += 1; });
  storage.listeners.get('storage')({ key: 'pip-penguins.v1' });
  storage.listeners.get('pageshow')({ persisted: false });
  assert.equal(written, 0);
  storage.listeners.get('storage')({ key: KEY });
  storage.listeners.get('pageshow')({ persisted: true });
  assert.equal(written, 2);
});

test('without a name of a game the check is of the data alone, and `beforeEnvelopes` reads an old save', () => {
  const storage = fakeStore();
  const api = store({ game: null, beforeEnvelopes: (parsed) => Array.isArray(parsed.solved) });
  api.saveStore(solved(api, [1]));
  const data = sanitize({ solved: [1] });
  assert.equal(storage.map.get(KEY), JSON.stringify({ version: 1, checksum: checksum(JSON.stringify(data)), data }));
  storage.map.set(KEY, '{"solved":[3,4]}');
  assert.deepEqual(api.loadStore().solved, [3, 4]);
});

test('`forCopy` leaves out of the copy, not out of the save', () => {
  const storage = fakeStore();
  const api = store({ forCopy: (save) => ({ ...save, halfway: null }) });
  api.saveStore({ ...api.loadStore(), halfway: { level: 3 } });
  assert.deepEqual(JSON.parse(storage.map.get(KEY)).data.halfway, { level: 3 });
  assert.equal(JSON.parse(api.exportSave()).data.halfway, null);
});

test('`pack` and `unpack` change how the data stands in the text, and the check is of that', () => {
  const storage = fakeStore();
  const api = store({
    pack: (save) => ({ ...save, solved: save.solved.join(' ') }),
    unpack: (data) => ({ ...data, solved: data.solved.split(' ').map(Number) }),
  });
  api.saveStore(solved(api, [1, 2]));
  assert.equal(JSON.parse(storage.map.get(KEY)).data.solved, '1 2');
  assert.deepEqual(api.loadStore().solved, [1, 2]);
});

test('a text over `longest` is made shorter as long as there is something to take', () => {
  const storage = fakeStore();
  const longest = store().exportSave(sanitize({ solved: [1, 2, 3] })).length;
  const api = store({ longest, shorten: (save) => save.solved.shift() !== undefined });
  api.saveStore(solved(api, [1, 2, 3, 4, 5]));
  assert.deepEqual(api.loadStore().solved, [3, 4, 5]);
  assert.equal(storage.map.get(KEY).length, longest);
  const tight = store({ longest: 1, shorten: () => false });
  assert.equal(tight.saveStore(sanitize({ solved: [1] })), true, 'what cannot be shortened is still saved');
});

test('with `keepNewer` a save of a later version is never written over', () => {
  const newer = envelopeOf({ solved: [9], later: true }, 'pips-kites', 2);
  const storage = fakeStore({ [KEY]: newer });
  const api = store({ keepNewer: true });
  assert.equal(api.newerSave(), true);
  assert.equal(api.storageWorks(), false);
  assert.equal(api.saveStore(sanitize({ solved: [1] })), false);
  assert.equal(api.importSave(newer).status, 'invalid');
  assert.equal(storage.map.get(KEY), newer);
  assert.deepEqual(JSON.parse(api.exportSave()).data.solved, [1], 'this visit can still be kept as a copy');
  storage.map.set(KEY, envelopeOf({ solved: [9] }, 'pips-penguins', 2));
  assert.equal(api.newerSave(), false, 'another game’s is not ours to guard');
  const off = store();
  storage.map.set(KEY, newer);
  assert.equal(off.newerSave(), false);
  assert.equal(off.saveStore(sanitize({ solved: [1] })), true);
});

test('`remember` does not open the same text twice', () => {
  const storage = fakeStore();
  let unpacked = 0;
  const api = store({ remember: 2, unpack: (data) => { unpacked += 1; return data; } });
  storage.map.set(KEY, envelopeOf(sanitize({ solved: [1] })));
  api.loadStore();
  api.loadStore();
  assert.equal(unpacked, 1);
  assert.deepEqual(api.loadStore().solved, [1]);
});

test('both the save and its backup can be read', () => {
  const storage = fakeStore();
  const api = store();
  assert.deepEqual(api.readBoth(), [null, null]);
  api.saveStore(solved(api, [1]));
  api.saveStore(solved(api, [1, 2]));
  assert.deepEqual(api.readBoth().map((save) => save.solved), [[1, 2], [1]]);
  storage.map.set(KEY, 'damaged');
  assert.equal(api.readBoth()[0], null);
});

test('another storage than the browser’s can be given', () => {
  const browser = fakeStore();
  const held = new Map();
  const api = store({ storage: () => ({ getItem: (key) => held.get(key) ?? null, setItem: (key, value) => held.set(key, value) }) });
  api.saveStore(solved(api, [1]));
  assert.deepEqual(api.loadStore().solved, [1]);
  assert.equal(browser.map.size, 0);
  assert.equal(held.size, 1);
});

/** The same game one version later: with a field of its own more, last. */
const newer = () => createStore({
  key: KEY, game: 'pips-kites', sanitize: (input) => ({ ...sanitize(input), days: isObject(input) && isObject(input.days) ? input.days : {} }),
  fresh: () => ({ solved: [] }),
});

test('a page of before an update leaves the fields it does not know as they were', () => {
  const storage = fakeStore();
  const after = newer();
  after.saveStore({ ...after.loadStore(), solved: [1], days: { '2026-12-01': [600, 3] } });
  const before = store();
  for (const list of [[1, 2], [1, 2, 3]]) assert.equal(before.saveStore(solved(before, list)), true);
  assert.deepEqual(after.loadStore().days, { '2026-12-01': [600, 3] });
  assert.deepEqual(after.loadStore().solved, [1, 2, 3]);
  storage.map.set(KEY, 'half');
  assert.deepEqual(after.loadStore().days, { '2026-12-01': [600, 3] }, 'also in the backup');
  before.saveStore(solved(before, [4]));
  assert.deepEqual(after.loadStore().days, { '2026-12-01': [600, 3] }, 'also when only the backup was sound');
});

test('a field that this version knows and leaves out is not written back', () => {
  const storage = fakeStore();
  const api = createStore({
    key: KEY, game: 'pips-kites', fresh: () => ({}),
    sanitize: (input) => ({ ...sanitize(input), ...(isObject(input) && input.note ? { note: String(input.note) } : {}) }),
  });
  api.saveStore({ ...api.loadStore(), note: 'once' });
  api.saveStore({ ...api.loadStore(), note: '' });
  assert.equal('note' in JSON.parse(storage.map.get(KEY)).data, false);
});

test('a restored copy does not give back the time that was played today', () => {
  fakeStore();
  const api = store();
  const today = localDay();
  const counted = (seconds) => ({ day: today, seconds, bonus: 0, levels: 2, sinceBreak: 2 });
  api.saveStore({ ...solved(api, [1]), playToday: counted(60) });
  const copy = api.exportSave();
  api.saveStore({ ...solved(api, [1, 2]), playToday: counted(1800) });
  const restored = api.importSave(copy);
  assert.equal(restored.status, 'ok');
  assert.deepEqual(restored.save.solved, [1]);
  assert.equal(restored.save.playToday.seconds, 1800);
  assert.equal(api.loadStore().playToday.seconds, 1800);
});

test('a device with no play today takes what the copy says', () => {
  fakeStore();
  const api = store();
  api.saveStore({ ...solved(api, [1]), playToday: { day: localDay(), seconds: 60, bonus: 0, levels: 1, sinceBreak: 1 } });
  const copy = api.exportSave();
  fakeStore();
  const other = store();
  assert.equal(other.importSave(copy).save?.playToday.seconds, 60);
});
