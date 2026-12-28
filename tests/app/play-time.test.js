/** Play time is counted every frame and written only now and then. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayTime } from '../../src/app/play-time.js';
import { createPlayLimits } from '../../src/platform/play-limits.js';
import { installBrowser } from '../../testing/fake-browser.js';

/** A state as a game has it: the save, what is held, and what was written. */
function setUp(parental = { limitMin: 0, breakEvery: 0 }, limits = undefined) {
  const browser = installBrowser();
  const written = [];
  const state = {
    save: { parental },
    keep(patch) { state.save = { ...state.save, ...patch }; },
    store() { written.push(structuredClone(state.save.playToday)); },
  };
  const playTime = createPlayTime(() => state, limits);
  return { browser, state, playTime, written };
}

test('stored every ten seconds of play', () => {
  const { state, playTime, written } = setUp();
  for (let second = 0; second < 9; second++) playTime.add(1);
  assert.equal(written.length, 0);
  playTime.add(1);
  assert.equal(written.length, 1);
  assert.equal(state.save.playToday.seconds, 10);
  for (let second = 0; second < 10; second++) playTime.add(1);
  assert.deepEqual(written.map((day) => day.seconds), [10, 20]);
});

test('stored when the page is hidden or closed, and when a level is left', () => {
  const { browser, playTime, written } = setUp();
  playTime.add(3);
  browser.hide(true);
  assert.equal(written.length, 1);
  browser.hide(false);
  playTime.add(3);
  browser.window.dispatch('pagehide');
  assert.equal(written.length, 2);
  playTime.add(3);
  playTime.store();
  assert.deepEqual(written.map((day) => day.seconds), [3, 6, 9]);
});

test('nothing is written when no time was added', () => {
  const { browser, playTime, written } = setUp();
  playTime.store();
  browser.hide(true);
  browser.hide(false);
  browser.window.dispatch('pagehide');
  assert.equal(written.length, 0);
});

test('a finished level is counted and stored, and says when it is time to rest', () => {
  const { playTime, written } = setUp({ limitMin: 0, breakEvery: 3 });
  assert.deepEqual([playTime.done(), playTime.done(), playTime.done(), playTime.done()], [null, null, 'break', null]);
  assert.equal(written.length, 4);
  assert.deepEqual([written[3].levels, written[3].sinceBreak], [4, 1]);
});

test('passing the limit is said once, and a used-up day outranks a break', () => {
  const { playTime } = setUp({ limitMin: 15, breakEvery: 1 });
  let passed = 0;
  for (let second = 0; second < 15 * 60 + 20; second++) if (playTime.add(1)) passed += 1;
  assert.equal(passed, 1);
  assert.equal(playTime.done(), 'limit');
});

test('a game of days counts its days', () => {
  const { playTime, written } = setUp({ limitMin: 0, breakEvery: 0 }, createPlayLimits({ counts: 'days' }));
  playTime.done();
  assert.equal(written[0].days, 1);
  assert.equal('levels' in written[0], false);
});
