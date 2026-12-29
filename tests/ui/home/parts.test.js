/** The parts of a start screen: the sound that asks first, and what a game may say differently. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { el } from '../../../src/ui/base/dom.js';
import { placeButton, playButton, settingsButton, soundButton, titleOf } from '../../../src/ui/home/parts.js';
import { harness } from './harness.js';

/** A document to make nodes in. */
const page = () => harness().open();

test('the sound button asks until it is answered, and a tap on the question is a yes', () => {
  const app = harness().open({ muted: true, soundChosen: false });
  app.home.open('start');
  const sound = app.find('sound');
  assert.ok(sound.classList.contains('is-asking'));
  assert.ok(app.words(sound).includes('Sound on?'));
  app.tap('sound');
  assert.deepEqual(app.called('sound'), [['sound', false]]);
  assert.deepEqual(app.called('sfx'), [['sfx', 'button']], 'a hello');
  assert.ok(!sound.classList.contains('is-asking'));
  assert.equal(sound.getAttribute('aria-pressed'), 'true');
  assert.equal(sound.getAttribute('aria-label'), 'Sound on');
  app.tap('sound');
  assert.equal(sound.getAttribute('aria-pressed'), 'false');
  assert.equal(app.called('sfx').length, 1, 'no click when the sound goes off');
});

test('a game without a hello plays none, and can show the save anew', () => {
  page();
  const state = { muted: true, soundChosen: true };
  const calls = [];
  const sound = soundButton({ getState: () => state, onSound: (muted) => Object.assign(state, { muted }), onSfx: (name) => calls.push(name) }, { hello: false });
  sound.node.click();
  assert.equal(state.muted, false);
  assert.deepEqual(calls, []);
  state.muted = true;
  sound.sync();
  assert.equal(sound.node.getAttribute('aria-pressed'), 'false');
});

test('Play takes a sign and a picture of its own', () => {
  page();
  const [sign, aside] = [el('span'), el('span')];
  const play = playButton({ sign, aside, onClick: () => {} });
  assert.equal(play.children[0], sign);
  assert.equal(play.children.at(-1), aside);
  assert.equal(play.children[1].children.length, 1, 'only the word, with nothing under it');
});

test('a small button is named as the game’s style sheet calls it', () => {
  page();
  const button = placeButton('shelf', el('span'), 'Shelf', () => {}, { kind: 'go' });
  assert.equal(button.className, 'btn home-go home-go--shelf');
  assert.equal(button.getAttribute('data-key'), 'shelf');
});

test('the settings button says nothing of the tap to the game', () => {
  page();
  const got = [];
  settingsButton((...args) => got.push(args)).click();
  assert.deepEqual(got, [[]]);
});

test('the name reads left to right unless the game says otherwise, with words only where the drawing has none', () => {
  page();
  const mark = el('span');
  const named = titleOf({ mark });
  assert.equal(named.getAttribute('dir'), 'ltr');
  assert.equal(named.children.length, 1);
  const worded = titleOf({ mark: el('span'), words: 'Pip’s Kites', dir: null });
  assert.equal(worded.getAttribute('dir'), null);
  assert.equal(worded.children[0].textContent, 'Pip’s Kites');
});
