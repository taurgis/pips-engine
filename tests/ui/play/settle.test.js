/** A button that has just appeared waits, and a card waits until the tapping stops (ui/play/settle.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettle, LATEST_MS, QUIET_MS, SETTLE_MS } from '../../../src/ui/play/settle.js';

/** A finger, a card and a clock: `tap` at a moment says whether a tap on the card counts. */
function setUp() {
  let now = 0;
  let down = () => {};
  let click = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  const card = /** @type {any} */ ({ addEventListener: (_, listener) => { click = listener; } });
  const tap = (at, detail = 1) => {
    now = at;
    if (detail) down({ timeStamp: at });
    let counts = true;
    click({ detail, preventDefault() {}, stopImmediatePropagation() { counts = false; } });
    return counts;
  };
  return { tap, come: (at) => { now = at; settle.come(card); }, before: (at) => { now = at; down({ timeStamp: at }); } };
}

test('a child who keeps on tapping does not skip the card', () => {
  const { tap, come, before } = setUp();
  before(0);
  come(100);
  for (let at = 230; at < 100 + LATEST_MS; at += 230) assert.equal(tap(at), false, `a tap at ${at} ms`);
});

test('after a moment without taps, and after a while anyway, a tap counts; a key at once', () => {
  const quiet = setUp();
  quiet.before(1000);
  quiet.come(1100);
  assert.equal(quiet.tap(1100, 0), true, 'a key');
  assert.equal(quiet.tap(1000 + QUIET_MS), true);
  assert.equal(quiet.tap(1000 + QUIET_MS + 50), true, 'and stays counting');

  const long = setUp();
  long.before(0);
  long.come(0);
  for (let at = 200; at < LATEST_MS; at += 200) long.tap(at);
  assert.equal(long.tap(LATEST_MS), true);
});

test('a slow device hears late of a tap from before the card: it does not count', () => {
  let now = 5000;
  let down = () => {};
  let click = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  settle.come(/** @type {any} */ ({ addEventListener: (_, listener) => { click = listener; } }));
  const tap = (at, landed) => {
    now = at;
    down({ timeStamp: landed });
    let counts = true;
    click({ detail: 1, preventDefault() {}, stopImmediatePropagation() { counts = false; } });
    return counts;
  };
  assert.equal(tap(5200, 4900), false);
  assert.equal(tap(6000, 5990), true);
});

test('without the card, the buttons ask: a key counts, a tap too soon does not', () => {
  let now = 0;
  let down = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  down({ timeStamp: 1 });
  now = 100;
  settle.come();
  assert.equal(settle.takes(/** @type {MouseEvent} */ ({ detail: 1 })), false);
  assert.equal(settle.takes(/** @type {MouseEvent} */ ({ detail: 0 })), true);
  assert.equal(settle.takes(), true);
});

test('without a page nothing is listened to', () => {
  assert.equal(createSettle(undefined).takes(), true);
});

/** Buttons with a `data-key`, a guard round them and a clock that runs the timers. */
function buttons(t, keys = ['next']) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let now = 0;
  let down = () => {};
  let click = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  settle.guard(/** @type {any} */ ({ addEventListener: (_, listener) => { click = listener; } }));
  const made = keys.map((key) => {
    const attributes = new Map([['data-key', key]]);
    return /** @type {any} */ ({
      attributes,
      getAttribute: (name) => attributes.get(name) ?? null,
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: (name) => attributes.delete(name),
      closest() { return this; },
    });
  });
  /** The clock goes to `at`, a millisecond at a time, so that every timer is on time. */
  const to = (at) => {
    while (now < at) {
      now += 1;
      t.mock.timers.tick(1);
    }
  };
  /** A tap that lands at `at` and says whether it reached the button. */
  const tap = (at, detail = 1, landed = at, button = made[0]) => {
    to(at);
    down({ timeStamp: landed });
    let reached = true;
    click({ detail, timeStamp: landed, target: button, preventDefault() { reached = false; }, stopPropagation() {} });
    return reached;
  };
  return { to, tap, made, wait: (options) => settle.wait(made, options) };
}

test('a button that has just appeared waits a moment, a key does not', (t) => {
  const { to, tap, made, wait } = buttons(t);
  to(100);
  wait();
  assert.equal(made[0].getAttribute('aria-disabled'), 'true');
  assert.equal(made[0].getAttribute('data-settling'), '');
  assert.equal(tap(150, 0), true);
  assert.equal(tap(100 + SETTLE_MS - 1), false);
  assert.equal(tap(100 + SETTLE_MS + 1), true);
  assert.equal(made[0].attributes.has('data-settling'), false);
});

test('on a card a child who keeps on tapping does not press a button, but is not held up for long', (t) => {
  const { to, tap, wait } = buttons(t);
  tap(1);
  to(100);
  wait({ card: true });
  for (let at = 300; at < 100 + LATEST_MS; at += 300) assert.equal(tap(at), false, `a tap at ${at} ms`);
  assert.equal(tap(100 + LATEST_MS + 301), true);
});

test('after a pause the buttons of a card take a tap', (t) => {
  const { to, tap, wait } = buttons(t);
  to(100);
  wait({ card: true });
  assert.equal(tap(100 + SETTLE_MS + QUIET_MS), true);
});

test('a tap from before the button, heard late, does not press it', (t) => {
  const { to, tap, wait } = buttons(t);
  to(5000);
  wait();
  to(5000 + SETTLE_MS + 100);
  assert.equal(tap(5000 + SETTLE_MS + 200, 1, 4900), false);
});

test('a finger that came down during the wait does not press, however late it is heard', (t) => {
  const { to, tap, wait } = buttons(t);
  to(100);
  wait();
  to(100 + SETTLE_MS + 100);
  assert.equal(tap(100 + SETTLE_MS + 200, 1, 300), false);
  assert.equal(tap(100 + SETTLE_MS + 300), true);
});

test('on a card, a finger that was still tapping does not press, however late it is heard', (t) => {
  const { to, tap, wait } = buttons(t);
  to(100);
  wait({ card: true });
  tap(800);
  to(2000);
  // Lands 200 ms after the tap before it, and is heard long after.
  assert.equal(tap(2000, 1, 1000), false);
  assert.equal(tap(2600), true);
});

test('Home answers at once, and a button the game has switched off stays the game\'s', (t) => {
  const { to, tap, made, wait } = buttons(t, ['home', 'go']);
  made[1].setAttribute('aria-disabled', 'true');
  wait();
  assert.equal(made[0].attributes.has('aria-disabled'), false);
  // The game answers a tap on its own switched-off button, as before.
  assert.equal(tap(10, 1, 10, made[1]), true);
  to(SETTLE_MS + 10);
  assert.equal(made[1].getAttribute('aria-disabled'), 'true');
});

test('a button the game has switched on waits too, and its aria-disabled stays the game\'s', (t) => {
  const { to, tap, made, wait } = buttons(t, ['go']);
  made[0].setAttribute('aria-disabled', 'false');
  wait();
  assert.equal(made[0].getAttribute('aria-disabled'), 'false');
  assert.equal(tap(100), false);
  made[0].setAttribute('aria-disabled', 'true');
  to(SETTLE_MS + 10);
  assert.equal(made[0].getAttribute('aria-disabled'), 'true');
  assert.equal(made[0].attributes.has('data-settling'), false);
});

test('a button that appears again while it waits looks ready only when a tap counts', (t) => {
  const { to, tap, made, wait } = buttons(t);
  to(100);
  wait({ card: true });
  to(400);
  wait({ card: true });
  to(100 + SETTLE_MS + 1);
  assert.equal(made[0].attributes.has('data-settling'), true, 'the first timer does not free it');
  assert.equal(made[0].getAttribute('aria-disabled'), 'true');
  to(400 + SETTLE_MS + 1);
  assert.equal(made[0].attributes.has('data-settling'), false);
  assert.equal(made[0].attributes.has('aria-disabled'), false);
  assert.equal(tap(400 + SETTLE_MS + 2), true);
});
