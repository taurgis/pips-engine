/** The frame loop: hidden and covered. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLoop } from '../../src/app/loop.js';
import { installBrowser } from '../../testing/fake-browser.js';

function setUp() {
  const browser = installBrowser();
  const seen = { board: [], always: [], hidden: 0, visible: 0 };
  const loop = createLoop({
    board: (dt) => seen.board.push(dt),
    always: (dt) => seen.always.push(dt),
    onHidden: () => { seen.hidden += 1; },
    onVisible: () => { seen.visible += 1; },
  });
  return { browser, loop, seen };
}

test('a hidden page stops the loop, a visible one starts it again without a jump', () => {
  const { browser, loop, seen } = setUp();
  loop.start();
  loop.start();
  assert.equal(browser.frames(), 1, 'one loop, however often it is started');
  browser.frame();
  browser.hide(true);
  assert.equal(seen.hidden, 1);
  assert.equal(browser.frames(), 0);
  loop.start();
  assert.equal(browser.frames(), 0, 'not while hidden');
  browser.advance(60_000);
  browser.hide(false);
  assert.equal(seen.visible, 1);
  browser.frame();
  assert.equal(seen.always.length, 2);
  assert.ok(seen.always.at(-1) < 0.02, 'the time away does not count');
});

test('a cover stops drawing the board, not the clock', () => {
  const { browser, loop, seen } = setUp();
  loop.start();
  loop.cover('home', true);
  loop.cover('settings', true);
  browser.frame();
  assert.deepEqual([seen.board.length, seen.always.length], [0, 1]);
  loop.cover('settings', false);
  browser.frame();
  assert.equal(seen.board.length, 0, 'every cover has to go');
  loop.cover('home', false);
  browser.frame();
  assert.deepEqual([seen.board.length, seen.always.length], [1, 3]);
});

test('the board is drawn as often as what moves on it needs', () => {
  const browser = installBrowser();
  const motion = { lively: false, calm: false };
  const drawn = [];
  let always = 0;
  const loop = createLoop({
    motion: () => motion,
    board: (dt, lively) => drawn.push({ dt, lively }),
    always: () => { always += 1; },
    onHidden: () => {},
    onVisible: () => {},
  });
  const second = () => {
    drawn.length = 0;
    for (let i = 0; i < 60; i++) browser.frame(1000 / 60);
    return drawn.length;
  };
  loop.start();
  assert.ok(Math.abs(second() - 30) <= 1, 'at rest');
  assert.equal(always, 60, 'the clock runs on every frame');
  motion.lively = true;
  assert.equal(second(), 60);
  assert.ok(drawn.every((picture) => picture.lively));
  Object.assign(motion, { lively: false, calm: true });
  assert.equal(second(), 0, 'calm and nothing moves');

  loop.cover('settings', true);
  second();
  loop.cover('settings', false);
  assert.equal(second(), 1, 'what was covered is drawn once');
  browser.hide(true);
  browser.hide(false);
  assert.equal(second(), 1, 'and so is a page that comes back');
});

test('a beat of the engine holds moving pictures to 30, and rest is as before', () => {
  const browser = installBrowser();
  const motion = { lively: true, calm: false };
  let drawn = 0;
  const loop = createLoop({
    motion: () => motion,
    beat: () => 1000 / 30,
    board: () => { drawn += 1; },
    always: () => {},
    onHidden: () => {},
    onVisible: () => {},
  });
  const second = () => {
    drawn = 0;
    for (let i = 0; i < 60; i++) browser.frame(1000 / 60);
    return drawn;
  };
  loop.start();
  const moving = second();
  assert.ok(Math.abs(moving - 30) <= 1, `moving: ${moving}`);
  motion.lively = false;
  assert.ok(Math.abs(second() - 30) <= 1, 'at rest');
});

test('a game that judges the device itself hears of each picture, and of each break in them', () => {
  const browser = installBrowser();
  const seen = [];
  const loop = createLoop({
    board: () => seen.push('board'),
    drawn: (now, lively) => seen.push(['drawn', lively]),
    paused: () => seen.push('paused'),
    always: () => {},
    onHidden: () => {},
    onVisible: () => {},
  });
  loop.start();
  browser.frame();
  assert.deepEqual(seen.splice(0), ['board', ['drawn', true]]);
  loop.cover('home', true);
  loop.cover('settings', true);
  browser.frame();
  loop.cover('settings', false);
  assert.deepEqual(seen.splice(0), [], 'nothing drawn, and still covered');
  loop.cover('home', false);
  assert.deepEqual(seen.splice(0), ['paused']);
  browser.hide(true);
  assert.deepEqual(seen.splice(0), ['paused']);
  browser.hide(false);
  loop.hold(true);
  assert.deepEqual(seen.splice(0), ['paused']);
});

test('a board that keeps faulting is left alone, until something lay over it', () => {
  const browser = installBrowser();
  let tries = 0;
  let broken = true;
  let always = 0;
  const loop = createLoop({
    board: () => { tries += 1; if (broken) throw new Error('a fault'); },
    always: () => { always += 1; },
    onHidden: () => {},
    onVisible: () => {},
  });
  loop.start();
  let faults = 0;
  for (let i = 0; i < 8; i += 1) {
    try { browser.frame(); } catch { faults += 1; }
  }
  assert.deepEqual([tries, faults], [3, 3]);
  assert.equal(always, 5, 'the rest of the screen goes on');
  loop.cover('home', true);
  loop.cover('home', false);
  broken = false;
  browser.frame();
  browser.frame();
  assert.equal(tries, 5);
});
