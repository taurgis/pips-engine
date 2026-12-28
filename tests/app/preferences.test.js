/** The saved choices on a board that may not be there yet. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPreferences, applyToBoard } from '../../src/app/preferences.js';
import { t } from '../../src/i18n/index.js';
import '../../src/ui/base/register.js';
import { installBrowser } from '../../testing/fake-browser.js';

function setUp() {
  installBrowser();
  const seen = [];
  const board = {
    setCalm: (calm) => seen.push(['calm', calm]), setExtraClear: (on) => seen.push(['clear', on]),
    setQuality: (quality) => seen.push(['quality', quality]),
  };
  const audio = { setVolumes() {}, setMuted() {} };
  const save = { localeChosen: false, calm: true, leftHanded: false, muted: true, quality: 'saver' };
  return { seen, board, audio, save };
}

test('without a board everything else is applied, and a new board gets its choices later', () => {
  const { seen, board, audio, save } = setUp();
  applyPreferences(save, null, { audio, board: null });
  assert.ok(document.documentElement.classList.contains('calm'));
  applyToBoard(save, board);
  assert.deepEqual(seen, [['calm', true], ['clear', false], ['quality', 'saver']]);
});

test('a new board keeps the quality it picked itself when the choice is automatic', () => {
  const { seen, board, save } = setUp();
  applyToBoard({ ...save, quality: 'auto' }, board);
  assert.deepEqual(seen.map(([what]) => what), ['calm', 'clear']);
});

test('"Extra clear" reaches the board from the save, or from the device\'s own wish', () => {
  const { seen, board, save } = setUp();
  applyToBoard({ ...save, extraClear: true }, board);
  assert.deepEqual(seen.find(([what]) => what === 'clear'), ['clear', true]);
  window.matchMedia = (query) => ({ matches: query.includes('contrast'), addEventListener() {} });
  applyToBoard(save, board);
  assert.deepEqual(seen.filter(([what]) => what === 'clear').at(-1), ['clear', true]);
});

test('a game may have the page say what it is about, in the language on screen', () => {
  const { board, audio, save } = setUp();
  const meta = document.createElement('meta');
  let asked = 0;
  document.querySelector = (selector) => { asked += 1; return selector === 'meta[name="description"]' ? meta : null; };
  applyPreferences(save, null, { audio, board });
  assert.equal(asked, 0, 'only when the game asks');
  applyPreferences(save, null, { audio, board }, { about: 'base.reload' });
  assert.equal(meta.getAttribute('content'), t('base.reload'));
});
