/** The bar that says a new version waits. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LOCALE_IDS, setLocale } from '../../src/i18n/index.js';
import { updateBanner } from '../../src/ui/update/index.js';
import messages from '../../src/ui/update/messages.js';
import { root } from '../helpers/files.mjs';
import { installDom } from '../../testing/fake-dom.js';

function setUp() {
  installDom();
  setLocale('en');
  let updates = 0;
  const bar = updateBanner({ onUpdate: () => { updates += 1; } });
  const button = [...bar.walk()].find((node) => node.getAttribute('data-key') === 'update');
  return { bar, button, updates: () => updates };
}

test('the bar says that there is a new version, and its button loads it', () => {
  const ui = setUp();
  assert.equal(ui.bar.getAttribute('role'), 'status');
  assert.deepEqual([...ui.bar.walk()].map((node) => node.textContent).filter(Boolean), ['A new version is ready!', 'Update']);
  ui.button.click();
  assert.equal(ui.updates(), 1);
  assert.equal(ui.bar.hidden, true);
});

test('a double tap loads once', () => {
  const ui = setUp();
  ui.button.click();
  ui.button.click();
  assert.equal(ui.updates(), 1);
});

test('the bar speaks every language', () => {
  assert.deepEqual(Object.keys(messages).sort(), [...LOCALE_IDS].sort());
  for (const words of Object.values(messages)) assert.ok(words.available && words.reload);
});

test('the bar floats, also where a screen puts all its children in its flow', () => {
  const css = readFileSync(join(root, 'src/ui/update/update.css'), 'utf8');
  assert.match(css, /^body \.update-banner \{ position: fixed; \}$/m);
  assert.match(css, /^\.update-banner\[hidden\] \{ display: none; \}$/m);
});
