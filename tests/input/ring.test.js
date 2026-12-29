/** The ring of the keyboard and the guard against a swipe (input/ring.js, still.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { installDom } from '../../testing/fake-dom.js';
import { ARROWS, beside, createMark, nearest, nextStop, playButton, putMark } from '../../src/input/ring.js';
import { keepStill } from '../../src/input/still.js';

const [a, b, c, d] = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }];
const stops = [a, b, c, d];

test('an arrow goes to the nearest stop it points at, and past the edge round to the other side', () => {
  assert.equal(nextStop(stops, a, ARROWS.ArrowRight), b);
  assert.equal(nextStop(stops, a, ARROWS.ArrowDown), c);
  assert.equal(nextStop(stops, b, ARROWS.ArrowRight), a);
  assert.equal(nextStop(stops, c, ARROWS.ArrowUp), a);
  assert.equal(beside(stops, a, ARROWS.ArrowRight), b);
  assert.equal(beside(stops, b, ARROWS.ArrowRight), null);
});

test('stops a few pixels apart count as one row where the game says so', () => {
  const slanted = [a, { x: 10, y: 5 }, { x: 2, y: 100 }];
  assert.equal(nextStop(slanted, a, ARROWS.ArrowDown), slanted[1], 'five pixels down is down');
  assert.equal(nextStop(slanted, a, ARROWS.ArrowDown, { level: 8 }), slanted[2]);
});

test('the nearest stop, for a ring whose camera has moved', () => {
  assert.equal(nearest(stops, { x: 90, y: 80 }), d);
});

test('a plain button of the screen may be left by the arrows, one of a card or a dialog not', () => {
  const button = (role, inDialog) => {
    const found = { getAttribute: () => role, closest: () => (inDialog ? {} : null) };
    return { closest: (selector) => (selector === '.play button' ? found : null), found };
  };
  const plain = button(null, false);
  assert.equal(playButton(plain), plain.found);
  assert.equal(playButton(button('tab', false)), null);
  assert.equal(playButton(button(null, true)), null);
  assert.equal(playButton(null), null);
  assert.equal(playButton(plain, '.board-button'), null);
});

test('the ring is on the page, out of sight until it is put somewhere', () => {
  const document = installDom();
  const mark = createMark(/** @type {any} */ (document));
  assert.equal(mark.className, 'tap-mark');
  assert.equal(mark.hidden, true);
  assert.ok(document.body.contains(mark));
  mark.style = {};
  putMark(/** @type {any} */ (mark), { x: 3, y: 4 });
  assert.deepEqual([mark.style.left, mark.style.top, mark.hidden], ['3px', '4px', false]);
});

test('a swipe over the board is stopped, but not a zoomed page, a busy browser or what the game lets through', () => {
  const view = { visualViewport: { scale: 1 } };
  const listeners = new Map();
  const canvas = /** @type {any} */ ({
    ownerDocument: { defaultView: view },
    addEventListener: (type, listener, options) => listeners.set(type, { listener, options }),
    removeEventListener: (type) => listeners.delete(type),
  });
  const move = (extra = {}) => {
    let stopped = false;
    listeners.get('touchmove').listener({ preventDefault: () => { stopped = true; }, ...extra });
    return stopped;
  };
  const off = keepStill(canvas);
  assert.equal(listeners.get('touchmove').options.passive, false);
  assert.equal(move(), true);
  assert.equal(move({ cancelable: false }), false);
  view.visualViewport.scale = 2;
  assert.equal(move(), false);
  off();
  assert.equal(listeners.size, 0);
  keepStill(canvas, { letThrough: (event) => event.touches.length > 1 });
  assert.equal(move({ touches: [1] }), true);
  assert.equal(move({ touches: [1, 2] }), false);
});
