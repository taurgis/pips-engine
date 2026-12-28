/** What a game does differently around the shared screens is handed to them. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setLocale } from '../../src/i18n/index.js';
import { dressDialogs, openDialog } from '../../src/ui/base/dialog.js';
import { addIcons, iconMarkup } from '../../src/ui/base/icons.js';
import { showNotice } from '../../src/ui/base/notice.js';
import { createSettings } from '../../src/ui/settings/index.js';
import { installDom } from '../../testing/fake-dom.js';
import { setUp, solveSum, typeSum } from './settings/harness.js';

test('every dialog gets what the game adds to it, and gives it back when it closes', (context) => {
  installDom();
  context.after(() => dressDialogs({}));
  const seen = [];
  dressDialogs({ watch(overlay, card) {
    seen.push(card.className);
    return () => seen.push('closed');
  } });
  openDialog({ label: 'a', closeLabel: 'Close' }).close();
  assert.deepEqual(seen, ['modal-card', 'closed']);
});

test('a game’s own drawing joins the shared ones', () => {
  addIcons({ wave: 'M2 12h20' });
  assert.match(iconMarkup('wave'), /M2 12h20/);
  assert.match(iconMarkup('close'), /m6 6/);
});

test('a notice shows the drawing it is given, and none otherwise', () => {
  const document = installDom();
  setLocale('en');
  const emblem = document.createElement('svg');
  assert.equal(showNotice('base.startupError', { emblem: () => emblem }).children[0], emblem);
  assert.equal(showNotice('base.startupError').children[0].tagName, 'P');
});

test('the settings tell the game when they open, when a part is chosen and when they close', () => {
  const ui = setUp();
  const seen = [];
  const settings = createSettings(ui.document.body, {
    getSave: () => ui.app.save,
    onChange() {},
    hasVoice: () => true,
    onVoices() {},
    onInstallChange() {},
    onSfx() {},
    onClose() {},
    crashAvailable: () => false,
    installWay: () => 'browser',
    offlineReady: () => false,
    storageWorks: () => true,
    onLayer: () => () => {},
  }, {
    overlayClass: 'mine',
    opened(card) {
      seen.push(card.className.includes('settings-card'));
      return () => seen.push('closed');
    },
    partShown: () => seen.push('part'),
  });
  settings.open('settings');
  const overlay = ui.document.body.children.at(-1);
  assert.match(overlay.className, /\bmine\b/);
  assert.equal(overlay.getAttribute('data-grownup'), 'false');
  ui.press('grownups');
  typeSum(ui.document, solveSum(ui.all().find((node) => node.className === 'gate-sum').textContent));
  assert.equal(ui.document.body.children.at(-1).getAttribute('data-grownup'), 'true');
  ui.press('tab-saves');
  settings.close();
  assert.deepEqual(seen, [true, 'closed', true, 'part', 'closed']);
});
