/** The whole screen in a tab: offered only where it can be, and in and out again. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFullscreen } from '../../src/platform/fullscreen.js';
import { browser } from './fake-browser.js';

test('a tab that can go full screen offers it, and goes in and out', async () => {
  const b = browser();
  const full = createFullscreen(b);
  assert.equal(full.offered(), true);
  await full.toggle();
  assert.equal(full.on(), true);
  assert.equal(full.filled(), false, 'full through the game is not "filled by other means"');
  await full.toggle();
  assert.equal(full.on(), false);
  assert.deepEqual(b.asked, [{ navigationUI: 'hide' }]);
});

test('Safari before 16.4 has the names with webkit only', async () => {
  const b = browser({ webkit: true });
  const full = createFullscreen(b);
  assert.equal(full.offered(), true);
  await full.toggle();
  assert.equal(full.on(), true);
  await full.toggle();
  assert.equal(full.on(), false);
});

test('an iPhone, and an installed game, are offered nothing', () => {
  assert.equal(createFullscreen(browser({ none: true })).offered(), false, 'no full screen for a page');
  assert.equal(createFullscreen(browser({ forbidden: true })).offered(), false, 'the page may not');
  assert.equal(createFullscreen(browser({ standalone: true })).offered(), false, 'on an iOS home screen');
  for (const mode of ['standalone', 'minimal-ui']) {
    assert.equal(createFullscreen(browser({ mode })).offered(), false, mode);
  }
  assert.equal(createFullscreen({ win: undefined }).offered(), false, 'no browser at all');
});

const MAC = { agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel' };

test('an iPad is offered no button, also when it says it is a Mac: the home screen fills it instead', () => {
  for (const how of [{ agent: 'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X)', touch: 5 }, { ...MAC, touch: 5 }, { ...MAC, touch: 5, webkit: true }]) {
    const full = createFullscreen(browser(how));
    assert.equal(full.offered(), false);
    assert.equal(full.fromHomeScreen(), true);
  }
  assert.equal(createFullscreen(browser({ ...MAC, touch: 5, standalone: true })).fromHomeScreen(), false, 'there already');
  assert.equal(createFullscreen(browser({ agent: 'iPhone', none: true })).fromHomeScreen(), false, 'an iPhone had no button to miss');
});

test('a Mac keeps the button, and so does a touch screen that is not Apple\'s', () => {
  for (const how of [MAC, { agent: 'Mozilla/5.0 (Linux; Android 10)', platform: 'Linux armv8l', touch: 5 }]) {
    const full = createFullscreen(browser(how));
    assert.equal(full.offered(), true);
    assert.equal(full.fromHomeScreen(), false);
  }
});

test("the browser's own full screen is nothing to offer over", () => {
  const full = createFullscreen(browser({ mode: 'fullscreen' }));
  assert.equal(full.filled(), true);
});

test('a refusal is said on the console and nothing else', async (context) => {
  const warned = context.mock.method(console, 'warn', () => {});
  const full = createFullscreen(browser({ refuses: true }));
  await full.toggle();
  assert.equal(full.on(), false);
  assert.equal(warned.mock.callCount(), 1);
});

test('a listener hears the change, until it stops', async () => {
  const b = browser();
  const full = createFullscreen(b);
  let heard = 0;
  const stop = full.onChange(() => { heard += 1; });
  await full.toggle();
  stop();
  await full.toggle();
  assert.equal(heard, 1);
});
