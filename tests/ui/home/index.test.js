/** The screens before a level: which one is up, how the child gets back, and the canvas that goes along. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.js';

const open = (look, state) => {
  const app = harness(look).open(state);
  app.home.open('start');
  return app;
};
const names = (app) => app.drawn.map(([name]) => name);

test('the start screen has the parts of the series and focuses Play', () => {
  const app = open();
  assert.deepEqual(app.keys(), ['language', 'sound', 'settings', 'play', 'map', 'shed']);
  assert.ok(app.words().includes('Play') && app.words().includes('here') && app.words().includes('English'));
  assert.ok(app.words().includes('Pip’s Kites'));
  assert.equal(globalThis.document.activeElement, app.find('play'));
  assert.deepEqual(names(app), ['setQuality', 'showPip']);
  assert.deepEqual(app.drawn[0], ['setQuality', 'saver']);
  app.tap('play');
  app.tap('language');
  app.tap('settings');
  assert.deepEqual(app.calls.filter(([what]) => what !== 'settled').map(([what]) => what), ['play', 'language', 'settings']);
});

test('another screen lies on the back button, and Back leads to the button that led there', () => {
  const app = open();
  app.tap('shed');
  assert.deepEqual(app.layers.map((layer) => layer.kind), ['shed']);
  assert.equal(app.byClass('home--shed').length, 1);
  assert.equal(app.byClass('home--start').length, 0);
  assert.equal(names(app).at(-1), 'leave', 'what the start screen made is freed');
  app.tap('back');
  assert.deepEqual(app.layers, []);
  assert.equal(globalThis.document.activeElement, app.find('shed'));
  assert.deepEqual(app.called('sfx'), [['sfx', 'button']]);
});

test('the device’s own back button does the same', () => {
  const app = open();
  app.tap('map');
  app.deviceBack();
  assert.equal(app.byClass('home--start').length, 1);
  assert.equal(globalThis.document.activeElement, app.find('map'));
});

test('a game whose Back makes no sound says so', () => {
  const app = open({ backSound: false });
  app.tap('map');
  app.tap('back');
  assert.deepEqual(app.called('sfx'), []);
});

test('without a third screen there is no button for it, and asking for it gives the start screen', () => {
  const app = open({ shed: false });
  assert.equal(app.find('shed'), null);
  app.home.open('shed');
  assert.equal(app.byClass('home--start').length, 1);
  assert.deepEqual(app.layers, []);
});

test('a new save draws the start screen again, not another screen', () => {
  const app = open();
  app.tap('map');
  app.home.refresh();
  assert.equal(app.byClass('home--map').length, 1);
  app.tap('back');
  const before = app.find('play');
  app.home.refresh();
  assert.notEqual(app.find('play'), before);
});

test('closing takes the screens away and lets the canvas rest', () => {
  const app = open();
  app.tap('map');
  app.home.close();
  assert.equal(app.root.children.length, 0);
  assert.deepEqual(app.layers, []);
  assert.deepEqual(names(app).slice(-2), ['leave', 'rest']);
});

test('the picture on a card borrows the canvas and gives it back', () => {
  const app = open();
  app.home.close();
  const card = globalThis.document.createElement('div');
  const away = app.home.picture(card, (view) => view.showPip('cave', []), 'high');
  assert.equal(card.children.length, 1);
  assert.deepEqual(app.drawn.slice(-2), [['setQuality', 'high'], ['showPip', 'cave', []]]);
  away();
  assert.equal(card.children.length, 0);
  assert.equal(names(app).at(-1), 'rest');
});
