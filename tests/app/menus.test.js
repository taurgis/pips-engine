/** The screens around a level, with screens that only note what they are asked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMenus } from '../../src/app/menus.js';
import { localDay } from '../../src/platform/play-time.js';
import { fakeScreens } from './fake-screens.js';

function setUp(save = {}, extra = {}, deps = {}) {
  let home = null;
  const screens = fakeScreens(save, {
    levels: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, place: 'meadow', dots: 1, board: [] })),
    onPlay: (id) => screens.seen.played.push(id),
    onUpdate() {},
    createStage: () => null,
    createHome: (callbacks) => {
      home = callbacks;
      screens.seen.order.push('home');
      return {
        open: (name) => screens.seen.home.push(name), close() {}, refresh: () => screens.seen.order.push('refresh'), ...extra,
      };
    },
    ...deps,
  });
  const menus = createMenus(screens.options);
  return { menus, ...screens, home: () => home };
}

test('the start screen is made before the settings, and shows the save', () => {
  const { home, seen, menus } = setUp({ solved: [1], muted: false }, {}, { homeState: (now) => ({ evening: now.muted }) });
  assert.deepEqual(seen.order, ['home', 'settings']);
  const shown = home().getState();
  assert.deepEqual(shown.solved, [1]);
  assert.equal(shown.updateReady, false);
  assert.equal(shown.evening, false);
  assert.deepEqual(shown.levels[1], { id: 2, place: 'meadow', dots: 1 });
  menus.updateReady();
  assert.equal(home().getState().updateReady, true);
  assert.equal(seen.order.at(-1), 'refresh');
});

test('Play without an answer about sound is a no, and it is asked once', () => {
  const { home, state, seen } = setUp();
  home().onPlay(1);
  assert.deepEqual([state.save.muted, state.save.soundChosen], [true, true]);
  assert.deepEqual(seen.played, [1]);
});

test('a used-up day gives the card about resting instead of the level', () => {
  const playToday = { day: localDay(), seconds: 20 * 60, bonus: 0, levels: 0, sinceBreak: 0 };
  const { home, seen } = setUp({ parental: { limitMin: 15 }, playToday, soundChosen: true });
  home().onPlay(1);
  assert.equal(seen.tired, 1);
  assert.deepEqual(seen.played, []);
});

test('the settings and the language page open over the start screen, which is drawn anew when they close', () => {
  const { home, seen, settings } = setUp();
  home().onSettings();
  home().onLanguage();
  assert.deepEqual(seen.opened, ['settings', 'language']);
  settings().onClose();
  assert.equal(seen.order.at(-1), 'refresh');
});

test('nothing is drawn anew over a level', () => {
  const { menus, seen } = setUp({}, {}, { playing: () => true });
  menus.applied();
  menus.updateReady();
  assert.equal(seen.order.includes('refresh'), false);
});

test('a screen lies over the start screen', () => {
  const { menus, seen } = setUp();
  menus.showHome('map');
  menus.showHome();
  assert.deepEqual(seen.home, ['start', 'map', 'start']);
});

test('the start screen has a way to the child’s own only when the game has one', () => {
  assert.equal('onMine' in setUp().home(), false);
  let opened = 0;
  let closed = 0;
  const { home } = setUp({}, { close: () => { closed += 1; } }, { onMine: () => { opened += 1; } });
  home().onMine();
  assert.deepEqual([opened, closed], [1, 1]);
});

/** A level that takes a while to make ready, and the means to finish it. */
function slow() {
  const waiting = [];
  const prepare = () => new Promise((done) => waiting.push(done));
  const finish = async () => {
    waiting.splice(0).forEach((done) => done());
    await new Promise((done) => setImmediate(done));
  };
  return { prepare, finish, waiting };
}

test('a level that is not ready opens once it is, and a second tap on the way changes nothing', async () => {
  const { prepare, finish, waiting } = slow();
  let closed = 0;
  const { home, seen } = setUp({ soundChosen: true }, { close: () => { closed += 1; } }, { prepare });
  home().onPlay(1);
  home().onPlay(2);
  assert.deepEqual([waiting.length, closed, seen.played], [1, 0, []]);
  await finish();
  assert.deepEqual([closed, seen.played], [1, [1]]);
});

test('a wave that is on its way already does not keep Play from working after it', () => {
  let busy = true;
  const { home, seen } = setUp({ soundChosen: true }, {}, { pass: (swap) => (busy ? false : swap()) });
  home().onPlay(1);
  busy = false;
  home().onPlay(2);
  assert.deepEqual(seen.played, [2]);
});

test('a level whose wave was dropped on the way home does not keep Play from working', () => {
  const swaps = [];
  const { menus, home, seen } = setUp({ soundChosen: true }, {}, { pass: (swap) => swaps.push(swap) && true });
  home().onPlay(1);
  menus.showHome();
  home().onPlay(2);
  swaps.forEach((swap) => swap());
  assert.deepEqual(seen.played, [2]);
});

test('with layerStays, a level on its way is let go when the map, the settings or the back button come in between', async () => {
  const { prepare, finish } = slow();
  let onBack = null;
  const back = { push: (_name, then) => {
    onBack = then;
    return () => {};
  } };
  const { home, seen } = setUp({ soundChosen: true }, {}, { prepare, back, layerStays: true });
  home().onPlay(1);
  home().onSettings();
  await finish();
  assert.deepEqual(seen.played, []);
  home().onLayer('map', () => {});
  home().onPlay(2);
  onBack();
  await finish();
  assert.deepEqual(seen.played, []);
  home().onPlay(3);
  await finish();
  assert.deepEqual(seen.played, [3]);
});

test('without layerStays, a screen over the start screen does not stop the level', async () => {
  const { prepare, finish } = slow();
  const { home, seen } = setUp({ soundChosen: true }, {}, { prepare });
  home().onPlay(1);
  home().onSettings();
  await finish();
  assert.deepEqual(seen.played, [1]);
});

test('with holdStage, the figures of the start screen wait while a level is made ready', async () => {
  const { prepare, finish } = slow();
  const made = [];
  const createStage = () => ({ update: (dt) => made.push(dt) });
  const { home } = setUp({ soundChosen: true }, {}, { prepare, createStage, holdStage: true });
  const view = home().createStage(null);
  view.update(1);
  home().onPlay(1);
  view.update(2);
  await finish();
  view.update(3);
  assert.deepEqual(made, [1, 3]);
});

test('a level that could not be made ready: Play answers the next tap', async (context) => {
  const thrown = [];
  const before = globalThis.window;
  globalThis.window = /** @type {any} */ ({ ...before, setTimeout: (run) => { try { run(); } catch (error) { thrown.push(error.message); } } });
  context.after(() => { globalThis.window = before; });
  let tries = 0;
  const { home, seen } = setUp({ soundChosen: true }, {}, {
    prepare: () => { tries += 1; return tries === 1 ? Promise.reject(new Error('no pictures')) : null; },
  });
  home().onPlay(1);
  await new Promise((done) => setImmediate(done));
  assert.deepEqual([seen.played, thrown], [[], ['no pictures']]);
  home().onPlay(1);
  assert.deepEqual(seen.played, [1]);
});
