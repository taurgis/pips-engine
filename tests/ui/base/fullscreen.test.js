/** The button for the whole screen, and the start screen's top row with it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFullscreen } from '../../../src/platform/fullscreen.js';
import { el } from '../../../src/ui/base/dom.js';
import { fullscreenButton } from '../../../src/ui/base/fullscreen.js';
import { topRow } from '../../../src/ui/home/parts.js';
import { browser } from '../../platform/fake-browser.js';
import { harness } from '../home/harness.js';

const make = (how) => {
  const app = harness().open();
  const fake = browser(how);
  const nodes = [];
  fake.doc.querySelectorAll = () => nodes;
  const screen = createFullscreen(fake);
  const node = fullscreenButton({ screen, doc: fake.doc });
  if (node) nodes.push(node);
  return { app, node, screen, fake };
};

test('where there is no full screen there is no button', () => {
  assert.equal(make({ none: true }).node, null);
  assert.equal(make({ mode: 'standalone' }).node, null);
});

test('the button goes in and out, keeps its name and says how it stands', async () => {
  const { node, screen } = make();
  assert.equal(node.getAttribute('data-key'), 'fullscreen');
  assert.equal(node.getAttribute('aria-label'), 'Full screen');
  assert.equal(node.getAttribute('aria-pressed'), 'false');
  node.click();
  await Promise.resolve();
  assert.equal(screen.on(), true);
  assert.equal(node.getAttribute('aria-pressed'), 'true');
  // The browser's own way out, as Escape or a swipe on an iPad.
  await screen.toggle();
  assert.equal(node.getAttribute('aria-pressed'), 'false');
});

test('the top row of a start screen is as it was where the browser offers nothing', () => {
  harness().open();
  const parts = ['language', 'sound', 'settings'].map((name) => el('button', { 'data-key': name }));
  const row = topRow(...parts);
  assert.equal(row.children[1].children.length, 2);
});
