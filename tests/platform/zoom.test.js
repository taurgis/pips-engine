/** Two fingers do not zoom the game, and a zoomed page can be left again. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isZoomed } from '../../src/platform/zoom.js';
import { guardZoom } from '../../src/ui/base/zoom.js';

function setUp() {
  const listeners = {};
  const marks = new Set();
  let resized = () => {};
  const view = { scale: 1, addEventListener: (type, run) => { resized = run; } };
  const win = { visualViewport: view };
  const doc = {
    documentElement: { toggleAttribute: (name, on) => (on ? marks.add(name) : marks.delete(name)) },
    addEventListener: (type, run, options) => { listeners[type] = { run, options }; },
  };
  guardZoom(/** @type {any} */ (win), /** @type {any} */ (doc));
  /** A gesture on an element that is, or is not, in the grown-ups corner. @returns {boolean} stopped */
  const gesture = (type, inCorner = false) => {
    let stopped = false;
    listeners[type].run({ target: { closest: () => (inCorner ? {} : null) }, preventDefault: () => { stopped = true; } });
    return stopped;
  };
  return { gesture, marks, listeners, zoom: (to) => { view.scale = to; resized(); } };
}

test('a scale a hair above 1 is not zoomed, and no visual viewport is not either', () => {
  assert.equal(isZoomed({ visualViewport: { scale: 1.009 } }), false);
  assert.equal(isZoomed({ visualViewport: { scale: 1.02 } }), true);
  assert.equal(isZoomed({}), false);
  assert.equal(isZoomed(null), false);
});

test('a pinch on the game is stopped, one in the grown-ups corner is not', () => {
  const { gesture, listeners } = setUp();
  for (const type of ['gesturestart', 'gesturechange']) {
    assert.equal(listeners[type].options.passive, false);
    assert.equal(gesture(type), true);
    assert.equal(gesture(type, true), false);
  }
});

test('a zoomed page is marked and may be pinched back', () => {
  const { gesture, marks, zoom } = setUp();
  assert.equal(marks.has('data-zoomed'), false);
  zoom(2);
  assert.equal(marks.has('data-zoomed'), true);
  assert.equal(gesture('gesturestart'), false);
  zoom(1);
  assert.equal(marks.has('data-zoomed'), false);
  assert.equal(gesture('gesturestart'), true);
});
