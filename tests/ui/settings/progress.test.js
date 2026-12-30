/** How it is going: the first part of the grown-ups corner, behind the sum, for a game that says something. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALE_IDS } from '../../../src/i18n/locale-list.js';
import { localDay } from '../../../src/platform/play-time.js';
import { journeyProgress } from '../../../src/ui/settings/progress-journey.js';
import { freshSave, setUp } from './harness.js';

const said = () => journeyProgress({
  places: [
    { name: 'Meadow', done: 20, of: 20 }, { name: 'Brook', done: 3, of: 20, here: true }, { name: 'Wood', done: 0, of: 20 },
  ],
  clever: ['Not one step back!', 'Three at once!'],
  about: 'Your child looks ahead here.',
  ask: 'Who goes first?',
});

const played = (seconds) => ({ ...freshSave(), playToday: { day: localDay(), seconds, bonus: 0, levels: 1, sinceBreak: 0 }, playLog: {} });

/** The corner of a game that says how it is going. */
const corner = (options = {}) => {
  const ui = setUp({ save: played(600), progress: said, ...options });
  ui.settings.open('settings');
  return ui;
};

const tabs = (ui) => ui.all().map((node) => node.getAttribute('data-key')).filter((key) => key?.startsWith('tab-'));

test('a game that says nothing keeps the corner it had', () => {
  const ui = setUp();
  ui.settings.open('settings');
  assert.match(ui.text(), /For parents: time limits, saves\./);
  ui.enterCorner();
  assert.deepEqual(tabs(ui), ['tab-time', 'tab-game', 'tab-saves', 'tab-access', 'tab-about']);
  assert.equal(ui.find('progress-week'), null);
});

test('the child sees that a grown-up can look, and nothing of it before the sum', () => {
  const ui = corner();
  assert.match(ui.text(), /For parents: how it is going, play time\./);
  ui.press('grownups');
  assert.ok(ui.gateOpen());
  assert.equal(ui.find('progress-week'), null);
  assert.doesNotMatch(ui.text(), /Who goes first|clever|Meadow/);
});

test('the corner opens on it, and the arrow keys walk six parts', () => {
  const ui = corner();
  ui.enterCorner();
  assert.deepEqual(tabs(ui), ['tab-progress', 'tab-time', 'tab-game', 'tab-saves', 'tab-access', 'tab-about']);
  assert.equal(ui.find('tab-progress').getAttribute('aria-selected'), 'true');
  ui.find('tab-progress').dispatch('keydown', { key: 'End' });
  assert.equal(ui.document.activeElement, ui.find('tab-about'));
  ui.find('tab-about').dispatch('keydown', { key: 'ArrowRight' });
  assert.equal(ui.document.activeElement, ui.find('tab-progress'));
  assert.ok(ui.find('progress-week'));
});

test('one screen of tiles, and no sentence but the question', () => {
  const ui = corner();
  ui.enterCorner();
  assert.match(ui.text(), /Last 7 days/);
  assert.match(ui.text(), /of 60 levels/);
  assert.match(ui.text(), /clever moments/);
  assert.match(ui.text(), /Who goes first\?/);
  assert.match(ui.text(), /Stays on this device/);
  assert.doesNotMatch(ui.text(), /looks ahead|Meadow|Not one step back/);
});

test('a tile opens its details, and both ways back lead to that tile', async () => {
  const ui = corner();
  ui.enterCorner();
  ui.press('progress-road');
  assert.match(ui.text(), /Meadow .*20 \/ 20/);
  assert.match(ui.text(), /Brook .*Here now .*3 \/ 20/);
  assert.doesNotMatch(ui.text(), /Wood/);
  assert.match(ui.text(), /looks ahead/);
  await ui.back();
  assert.equal(ui.document.activeElement, ui.find('progress-road'));

  ui.press('progress-clever');
  assert.match(ui.text(), /Not one step back/);
  ui.press('back');
  assert.equal(ui.document.activeElement, ui.find('progress-clever'));
  assert.deepEqual(ui.app.layers.map((layer) => layer.kind), ['settings-page'], 'only the corner is left on the back button');
});

test('the days are four weeks, and the week tile says how long', () => {
  const save = played(600);
  const ago = (days) => localDay(new Date(Date.now() - days * 86400000));
  save.playLog = { [ago(10)]: [3600, 2], [ago(2)]: [1200, 1] };
  const ui = corner({ save });
  ui.enterCorner();
  assert.match(ui.text(), /30 +min/);
  ui.press('progress-week');
  assert.match(ui.text(), /Last 4 weeks/);
  assert.match(ui.text(), /3 +days/);
  assert.match(ui.text(), /1 +hr +30 +min/);
});

test('nothing played yet shows no empty bars and no empty tiles', () => {
  const ui = corner({ save: { ...freshSave(), playLog: {} }, progress: () => journeyProgress({
    places: [{ name: 'Meadow', done: 0, of: 20, here: true }], clever: [], about: 'About.', ask: 'Who goes first?',
  }) });
  ui.enterCorner();
  assert.match(ui.text(), /Not played/);
  assert.equal(ui.find('progress-clever'), null);
  assert.ok(!ui.all().some((node) => node.className === 'progress-bar'));
});

test('the question has a screen of its own', () => {
  const ui = corner();
  ui.enterCorner();
  ui.press('progress-ask');
  assert.match(ui.text(), /Let your child say it first/);
});

test('every language has every text of the page', () => {
  for (const locale of LOCALE_IDS) {
    const ui = setUp({ locale, save: played(5400), progress: said });
    ui.settings.open('settings');
    ui.enterCorner();
    for (const tile of ['week', 'road', 'clever', 'ask']) {
      assert.doesNotMatch(ui.text(), /parents\.|settings\./, `${locale}: ${tile}`);
      ui.press(`progress-${tile}`);
      assert.doesNotMatch(ui.text(), /parents\.|settings\.|\{/, `${locale}: ${tile}`);
      ui.press('back');
    }
    ui.settings.close();
  }
});
