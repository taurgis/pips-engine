/** A line on a card, read aloud where the device can, and what a card says about resting (ui/play/rest.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerMessages, setLocale } from '../../../src/i18n/index.js';
import { installBrowser } from '../../../testing/fake-browser.js';
import shared from '../../../src/ui/play/messages.js';
import { createAdded, createMoreTime, createRest, createText, plain } from '../../../src/ui/play/rest.js';

registerMessages('play', shared);

const reader = (read) => {
  const said = [];
  return { said, callbacks: { canReadAloud: () => read, onReadAloud: (text) => said.push(text) } };
};
const texts = (node) => [...node.walk()].map((child) => child.textContent).filter(Boolean);

test('a line is a button that reads it, and a paragraph where nothing can', () => {
  installBrowser();
  const aloud = reader(true);
  const button = createText('Hello', aloud.callbacks, [], 'mine');
  assert.equal(button.tagName, 'BUTTON');
  assert.equal(button.className, 'play-line mine play-line--read');
  button.click();
  assert.deepEqual(aloud.said, ['Hello']);
  const quiet = createText('Hello', reader(false).callbacks);
  assert.equal(quiet.tagName, 'P');
  assert.deepEqual(texts(quiet), ['Hello']);
});

test('a line with a drawing in it is read by its text', () => {
  installBrowser();
  const aloud = reader(true);
  const line = { text: 'two lights', nodes: () => plain('two').nodes() };
  const button = createText(line, aloud.callbacks);
  button.click();
  assert.deepEqual(aloud.said, ['two lights']);
  assert.ok(texts(button).includes('two'));
});

test('a break and a used-up day say different words, and a grown-up can add time', () => {
  installBrowser();
  setLocale('en');
  const { callbacks } = reader(false);
  assert.equal(createRest('limit', callbacks).className, 'play-line play-rest play-rest--limit');
  assert.ok(texts(createRest('limit', callbacks)).includes('Pip is tired. Rest now.'));
  assert.ok(texts(createRest('break', callbacks)).includes('Stretch and drink some water!'));
  assert.ok(createAdded().textContent.includes('15'));
  let asked = 0;
  createMoreTime(() => { asked += 1; }).click();
  assert.equal(asked, 1);
});
