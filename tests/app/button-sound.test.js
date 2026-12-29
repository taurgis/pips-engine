/** Which taps on a button get the button sound. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { watchButtons } from '../../src/app/button-sound.js';

/** A page that hands a click to the listener, with targets that know what they sit in. */
function setUp(options = { own: ['undo', 'restart', 'sound', 'unmute', 'read-aloud'], settles: true }) {
  let listener = null;
  let capture = null;
  let pressed = 0;
  watchButtons({ addEventListener: (type, fn, down) => { listener = type === 'click' ? fn : null; capture = down; } },
    () => { pressed += 1; }, options);
  /** @param {{ key?: string, inside?: string[], disabled?: boolean, settling?: boolean, detail?: number }} [options] */
  function tap({ key = null, inside = ['.btn'], disabled = false, settling = false, detail = 1 } = {}) {
    const button = {
      disabled,
      getAttribute: (name) => ({ 'data-key': key, 'aria-disabled': settling ? 'true' : null })[name] ?? null,
      closest: (selector) => (inside.includes(selector) ? button : null),
    };
    const before = pressed;
    listener({ target: button, detail });
    return pressed - before;
  }
  return { tap, capture: () => capture };
}

test('a button gives one sound, decided before its own handler runs', () => {
  const { tap, capture } = setUp();
  assert.equal(capture(), true);
  for (const key of ['play', 'home', 'next', 'again', 'map', 'level-3', 'settings', 'lang-de', 'calm', 'privacy', null]) {
    assert.equal(tap({ key }), 1, String(key));
  }
});

test('not for a button with a sound of its own, one that reads aloud, or what is no button', () => {
  const { tap } = setUp();
  for (const key of ['undo', 'restart', 'sound', 'unmute', 'read-aloud']) assert.equal(tap({ key }), 0, key);
  assert.equal(tap({ inside: [] }), 0, 'the bubble, the board, the page behind a dialog');
  assert.equal(tap({ disabled: true }), 0);
});

test('the sum for grown-ups stays quiet: its keys, Cancel and the close button', () => {
  const { tap } = setUp();
  for (const key of ['gate-7', 'gate-ok', 'gate-cancel', null]) {
    assert.equal(tap({ key, inside: ['.btn', '.gate-card'] }), 0, String(key));
  }
});

test('a button that has only just appeared stays quiet under a finger, not under a key', () => {
  const { tap } = setUp();
  assert.equal(tap({ key: 'next', settling: true }), 0);
  assert.equal(tap({ key: 'next', settling: true, detail: 0 }), 1);
});

test('where buttons do not wait, a tap on one marked as not ready still sounds', () => {
  const { tap } = setUp({ own: [] });
  assert.equal(tap({ key: 'shake', settling: true }), 1);
  assert.equal(tap({ key: 'undo' }), 1, 'only what the game names is left out');
});

test("a button that waits on `ui/play/settle.js` is quiet under a finger, whatever the game says", () => {
  let listener = null;
  let pressed = 0;
  watchButtons({ addEventListener: (_, fn) => { listener = fn; } }, () => { pressed += 1; }, { own: [] });
  const button = { disabled: false, getAttribute: () => null, hasAttribute: (name) => name === 'data-settling', closest: (selector) => (selector === '.btn' ? button : null) };
  listener({ target: button, detail: 1 });
  assert.equal(pressed, 0);
  listener({ target: button, detail: 0 });
  assert.equal(pressed, 1, 'a key');
});
