/** The save as it is now: a change is stored and heard, and two tabs share one save, with the engine's own store. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLevels } from '../../src/app/levels.js';
import { createMerge, mergeCounts, mergeList, mergeNumbers } from '../../src/app/merge.js';
import { createState } from '../../src/app/state.js';
import { localDay } from '../../src/platform/play-time.js';
import { createFields, isObject } from '../../src/platform/save-fields.js';
import { createStore } from '../../src/platform/store.js';
import { createJourney, partByPart } from '../../src/shared/journey.js';
import { installBrowser } from '../../testing/fake-browser.js';

const KEY = 'pip-kites.v1';
const fields = createFields({
  volumes: { master: 1, music: 1, sfx: 0.8 }, locales: ['en'], qualities: ['auto', 'saver'],
  limits: [0, 15, 30], breaks: [0, 3, 5], feats: ['shortest', 'own', 'double'],
});
const sanitize = (input) => {
  const raw = isObject(input) ? input : {};
  return {
    solved: fields.levels(raw.solved), feats: fields.feats(raw.feats), newest: fields.newest(raw.newest, 'part', 10),
    help: fields.help(raw.help), ...fields.settings(raw), halfway: isObject(raw.halfway) ? { level: raw.halfway.level } : null,
  };
};
const api = createStore({
  key: KEY, game: 'pips-kites', sanitize, fresh: () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null }),
});
const merge = createMerge({
  counts: 'levels',
  fields: { solved: mergeNumbers, feats: mergeList, help: mergeCounts },
});
const journey = createJourney({ rule: partByPart() });
const earn = ({ part, moments, feats }) => {
  if (part !== null) return { part };
  const feat = moments.find((moment) => !feats.includes(moment));
  return feat ? { feat } : null;
};

function openTab(more) {
  const seen = { preferred: [], applied: [], takenOver: 0, crashSave: null };
  const state = createState({
    store: api,
    merge,
    prefer: (save, previous) => seen.preferred.push([save, previous]),
    crash: (getSave) => {
      seen.crashSave = getSave;
      return { apply() {} };
    },
    onApplied: (save) => seen.applied.push(save),
    onTakenOver: () => { seen.takenOver += 1; },
  });
  return { state: createLevels(state, { earn, completed: journey.completedPart, ...more }), seen };
}

function setUp(more) {
  const browser = installBrowser();
  return { browser, ...openTab(more) };
}

/** The browser tells a tab that another one has written the save. */
const tellTab = (browser) => browser.window.dispatch('storage', { key: KEY });
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const solve = (state, id) => state.change({ solved: [...state.save.solved, id] });
const stored = () => api.loadStore();
const earlier = (solved, feats = []) => api.saveStore({ ...api.loadStore(), solved, feats });

test('change stores the fields and applies them at once', () => {
  const { state, seen } = setUp();
  state.change({ muted: true, calm: true });
  assert.equal(stored().muted, true);
  assert.equal(state.save.calm, true);
  assert.equal(seen.applied.at(-1), state.save);
  assert.equal(seen.preferred.at(-1)[0], state.save);
  assert.equal(seen.preferred.at(-1)[1], null);
  assert.equal(seen.crashSave(), state.save);
  state.change({ muted: false });
  assert.equal(seen.preferred.at(-1)[1].muted, true, 'the save as it was last given');
});

test('replace applies a save that the store has already written', () => {
  const { browser, state, seen } = setUp();
  const writes = browser.storage.writes.length;
  state.replace({ ...state.save, muted: true });
  assert.equal(browser.storage.writes.length, writes);
  assert.equal(state.save.muted, true);
  assert.equal(seen.applied.length, 1);
});

test('keep holds a change until store, and applies nothing', () => {
  const { browser, state, seen } = setUp();
  const writes = browser.storage.writes.length;
  state.keep({ muted: false });
  assert.equal(browser.storage.writes.length, writes);
  assert.equal(seen.applied.length, 0);
  state.store();
  assert.ok(browser.storage.writes.length > writes);
  const after = browser.storage.writes.length;
  state.store();
  assert.equal(browser.storage.writes.length, after, 'nothing left to write');
});

test('a half-played level is written at once, and twice unless the game says to skip the same', () => {
  const { browser, state } = setUp();
  state.keepHalfway({ level: 3 });
  assert.deepEqual(stored().halfway, { level: 3 });
  const after = browser.storage.writes.length;
  state.keepHalfway({ level: 3 });
  assert.ok(browser.storage.writes.length > after);
  const skipping = setUp({ skipSame: true });
  skipping.state.keepHalfway({ level: 3 });
  const once = skipping.browser.storage.writes.length;
  skipping.state.keepHalfway({ level: 3 });
  assert.equal(skipping.browser.storage.writes.length, once);
  skipping.state.keepHalfway({ level: 4 });
  assert.ok(skipping.browser.storage.writes.length > once);
});

test('levels solved in a second tab survive a change here', () => {
  const browser = installBrowser();
  api.saveStore({ ...api.loadStore(), solved: [1, 2, 3] });
  const here = openTab();
  const there = openTab();
  for (const id of [4, 5, 6]) solve(there.state, id);
  tellTab(browser);
  assert.deepEqual(here.state.save.solved, range(1, 6));
  assert.ok(here.seen.takenOver > 0, 'the screens are told');
  here.state.change({ muted: false, soundChosen: true });
  assert.deepEqual(stored().solved, range(1, 6));
  assert.equal(stored().muted, false);
});

test('they survive also when the other tab wrote before this one heard of it', () => {
  installBrowser();
  const here = openTab();
  const there = openTab();
  for (const id of range(1, 200)) solve(there.state, id);
  there.state.change({ calm: true });
  here.state.change({ muted: false, soundChosen: true });
  assert.deepEqual(stored().solved, range(1, 200));
  assert.equal(stored().calm, true, 'a choice made there stays');
  assert.equal(stored().muted, false, 'and the one made here counts');
});

test('starting again in one tab is not undone by the other', () => {
  const browser = installBrowser();
  api.saveStore({ ...api.loadStore(), solved: [1, 2, 3] });
  const here = openTab();
  const there = openTab();
  here.state.keep({ playToday: { day: localDay(), seconds: 4, bonus: 0, levels: 0, sinceBreak: 0 } });
  there.state.replace(api.resetProgress(there.state.save));
  tellTab(browser);
  assert.deepEqual(here.state.save.solved, []);
  here.state.store();
  assert.deepEqual(stored().solved, []);
  assert.equal(stored().playToday.seconds, 4, 'play time counted here is not lost');
  solve(here.state, 1);
  assert.deepEqual(stored().solved, [1]);
});

test('an import in one tab with fewer levels is taken over too', () => {
  const browser = installBrowser();
  api.saveStore({ ...api.loadStore(), solved: [1] });
  const backup = browser.window.localStorage.getItem(KEY);
  api.saveStore({ ...api.loadStore(), solved: [1, 2, 3] });
  const here = openTab();
  const there = openTab();
  there.state.replace(api.importSave(backup).save);
  here.state.change({ calm: true });
  assert.deepEqual(stored().solved, [1]);
});

test('play time and extra time counted in two tabs add up', () => {
  installBrowser();
  const day = localDay();
  const counters = (patch) => ({ playToday: { day, seconds: 0, bonus: 0, levels: 0, sinceBreak: 0, ...patch } });
  const here = openTab();
  const there = openTab();
  here.state.keep(counters({ seconds: 8.5 }));
  there.state.change(counters({ seconds: 600, bonus: 15, levels: 3, sinceBreak: 3 }));
  here.state.store();
  assert.deepEqual(stored().playToday, { day, seconds: 608, bonus: 15, levels: 3, sinceBreak: 3 });
});

test('a text that cannot be trusted is not taken over', () => {
  const browser = installBrowser();
  const here = openTab();
  solve(here.state, 1);
  browser.window.localStorage.setItem(KEY, '{"version":1');
  tellTab(browser);
  assert.deepEqual(here.state.save.solved, [1]);
  assert.equal(here.seen.takenOver, 0);
  browser.window.dispatch('storage', { key: 'pip-wind-ups.v1' });
  assert.equal(here.seen.takenOver, 0);
});

test('what could not be written here is not lost when the other tab writes', () => {
  const browser = installBrowser();
  const here = openTab();
  const there = openTab();
  const { localStorage } = browser.window;
  const write = localStorage.setItem;
  localStorage.setItem = () => {
    throw new Error('QuotaExceededError');
  };
  solve(here.state, 1);
  localStorage.setItem = write;
  solve(there.state, 2);
  here.state.change({ calm: true });
  assert.deepEqual(stored().solved, [1, 2]);
});

test('the tenth level of a part finishes it, in any order, and once', () => {
  for (const [part, missing] of [[1, 10], [1, 5], [2, 11], [20, 200]]) {
    installBrowser();
    const first = (part - 1) * 10 + 1;
    earlier(range(first, first + 9).filter((id) => id !== missing));
    const { state } = openTab();
    assert.deepEqual(state.solved(missing), { isNew: true, earned: { part } }, `level ${missing}`);
    assert.deepEqual(state.solved(missing), { isNew: false, earned: null });
    assert.deepEqual(stored().newest, { part });
    assert.deepEqual(stored().solved, range(first, first + 9));
    assert.deepEqual(stored().feats, []);
  }
});

test('what was earned in the other tab is not earned again, and both stay', () => {
  installBrowser();
  const here = openTab();
  const there = openTab();
  there.state.solved(1, ['own']);
  there.state.solved(2, ['double']);
  assert.deepEqual(here.state.solved(3, ['own', 'shortest']).earned, { feat: 'shortest' });
  assert.deepEqual(stored().feats, ['own', 'double', 'shortest']);
  assert.deepEqual(stored().solved, [1, 2, 3]);
  assert.ok(here.seen.takenOver > 0);
});

test('an ordinary level brings nothing, and the last achievement is kept', () => {
  installBrowser();
  const { state } = openTab();
  assert.equal(state.solved(3).earned, null);
  assert.equal(state.save.newest, null);
  state.solved(4, ['shortest']);
  state.solved(5);
  assert.deepEqual(stored().newest, { feat: 'shortest' });
});
