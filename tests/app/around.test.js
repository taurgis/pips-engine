/** What lies over any game, with screens that only note what they are asked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAround } from '../../src/app/around.js';
import { localDay } from '../../src/platform/play-time.js';
import { fakeScreens } from './fake-screens.js';

function setUp(save, deps) {
  const screens = fakeScreens(save, deps);
  const around = createAround(screens.options);
  around.mountSettings();
  return { around, ...screens };
}

const usedUp = () => ({
  parental: { limitMin: 15 }, playToday: { day: localDay(), seconds: 20 * 60, bonus: 0, levels: 0, sinceBreak: 0 },
});

test('switching the sound on is answered at once, and only then', () => {
  const { around, seen, state } = setUp({ muted: true });
  around.choose({ calm: true });
  assert.deepEqual(seen.sounds, []);
  around.choose({ muted: false });
  assert.deepEqual(seen.sounds, [['button', { keep: true }]]);
  around.choose({ muted: false });
  assert.equal(seen.sounds.length, 1);
  assert.equal(state.save.calm, true);
  const answers = [];
  const own = setUp({ muted: true }, { onSoundOn: () => answers.push('hello') });
  own.around.choose({ muted: false });
  assert.deepEqual(answers, ['hello']);
});

test('a grown-up adds time behind the sum, it is stored, and what was asked for comes after', () => {
  const { around, seen, state } = setUp(usedUp());
  let went = 0;
  around.allow(() => { went += 1; });
  assert.deepEqual([seen.tired, went], [1, 0]);
  seen.moreTime();
  assert.deepEqual([state.save.playToday.bonus, seen.stored], [15, 1]);
  state.change({ parental: {} });
  seen.again();
  assert.equal(went, 1);
});

test('with time left, what was asked for is done at once', () => {
  const { around, seen } = setUp();
  let went = 0;
  around.allow(() => { went += 1; });
  assert.deepEqual([seen.tired, went], [0, 1]);
});

test('Play without an answer about sound is a no', () => {
  const { around, state } = setUp({ muted: false });
  around.noIfUnasked();
  assert.deepEqual([state.save.muted, state.save.soundChosen], [true, true]);
  state.change({ muted: false });
  around.noIfUnasked();
  assert.equal(state.save.muted, false);
});

test('the settings lie on the back button, and closing them takes it off', () => {
  const calls = [];
  const { around, seen, settings } = setUp({}, {
    onOpenSettings: () => calls.push('open'), onSettingsClosed: () => calls.push('closed'),
  });
  around.openSettings('grownups');
  assert.deepEqual(seen.opened, ['grownups']);
  settings().onClose();
  assert.deepEqual(calls, ['open', 'closed']);
  assert.deepEqual(seen.order, ['settings', 'back settings', 'left settings']);
});

test('starting again and putting a copy back forget before and after the save is replaced', () => {
  const { seen, state, settings } = setUp({ solved: [1] });
  settings().onReset();
  assert.deepEqual(state.save.solved, []);
  assert.deepEqual(seen.order.slice(1), ['forget', 'replace', 'forgotten']);
  seen.order.length = 0;
  assert.equal(settings().onImport('nonsense'), 'damaged');
  assert.deepEqual(seen.order, []);
  assert.equal(settings().onImport(settings().onExport()), 'ok');
  assert.deepEqual(seen.order, ['forget', 'replace', 'forgotten']);
  assert.deepEqual(state.save.solved, [9]);
});

test('the privacy page is there only when the game has one, and a game may give callbacks of its own', () => {
  const plain = setUp();
  assert.equal('privacyPage' in plain.settings(), false);
  assert.equal('privacyPage' in plain.cards(), false);
  const privacyPage = () => './privacy.html';
  const own = setUp({}, { privacyPage, more: { newerSave: () => true, getSave: () => 'mine' } });
  assert.equal(own.settings().privacyPage, privacyPage);
  assert.equal(own.cards().privacyPage, privacyPage);
  assert.equal(own.settings().newerSave(), true);
  assert.equal(own.settings().getSave(), 'mine');
});

test('after a crash a grown-up is asked once, not over a game, and a no is kept', () => {
  let playing = true;
  const { around, seen, state } = setUp({}, { playing: () => playing });
  around.crashed();
  assert.equal(seen.crash, null);
  playing = false;
  around.askAboutCrash();
  seen.crash.onNo();
  assert.equal(state.save.crashPromptDismissed, true);
  seen.crash = null;
  around.crashed();
  assert.equal(seen.crash, null);
});

test('a new version is noted', () => {
  const { around } = setUp();
  assert.equal(around.updateReady, false);
  around.newVersion();
  assert.equal(around.updateReady, true);
});

test('where nothing can be saved that is said once, on the start screen, before the question about a crash', () => {
  let said = 0;
  let works = false;
  let playing = true;
  const { options, seen } = fakeScreens({}, { playing: () => playing });
  const cards = options.createPrompts;
  options.createPrompts = (callbacks) => ({ ...cards(callbacks), unsaved: () => { said += 1; } });
  options.store.storageWorks = () => works;
  const around = createAround(options);

  around.askAboutCrash();
  assert.equal(said, 0, 'never over a game');
  playing = false;
  around.crashed();
  assert.deepEqual([said, seen.crash], [1, null]);
  around.askAboutCrash();
  assert.equal(said, 1);
  assert.ok(seen.crash, 'the crash is asked about the next time');

  works = true;
  assert.equal(createAround(options).warnUnsaved(), false);
  assert.equal(said, 1);
});
