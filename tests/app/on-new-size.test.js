/** A canvas is drawn anew when it has another size, also without a `resize` in time. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { onNewSize } from '../../src/app/on-new-size.js';

function setUp({ observer = true } = {}) {
  const canvas = { clientWidth: 375, clientHeight: 667 };
  const listeners = {};
  let observed = () => {};
  const win = {
    addEventListener: (type, run) => { listeners[type] = run; },
    ResizeObserver: observer ? class { constructor(run) { observed = run; } observe() {} } : undefined,
  };
  let drawn = 0;
  onNewSize(/** @type {any} */ (canvas), () => { drawn += 1; }, win);
  return { canvas, resize: () => listeners.resize(), observed: () => observed(), drawn: () => drawn };
}

test('on every resize of the window, and when only the canvas itself changed', () => {
  const page = setUp();
  page.resize();
  assert.equal(page.drawn(), 1);
  page.observed();
  assert.equal(page.drawn(), 1, 'the same size is not drawn again');
  page.canvas.clientWidth = 667;
  page.observed();
  assert.equal(page.drawn(), 2);
  page.observed();
  assert.equal(page.drawn(), 2);
});

test('a browser without ResizeObserver goes by the window alone', () => {
  const page = setUp({ observer: false });
  page.resize();
  assert.equal(page.drawn(), 1);
});
