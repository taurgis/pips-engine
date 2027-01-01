/** What a game brings of its own: switches, picture qualities, the count of a break and the warning about a newer save. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerMessages } from '../../../src/i18n/index.js';
import { el } from '../../../src/ui/base/dom.js';
import { addIcons } from '../../../src/ui/base/icons.js';
import messages from '../../../src/ui/settings/messages.js';
import { freshSave, setUp } from './harness.js';

/** A game's words beside the shared ones. */
registerMessages('settings', {
  ...messages,
  en: { ...messages.en, kites: 'Kites', kitesHelp: 'A kite shows the way.', tiny: 'Tiny', newerSave: 'A newer version saved here.' },
});

/** As a game would write it, with a drawing of its own. */
addIcons({ kite: 'M12 2l6 8-6 12-6-12z' });
const look = {
  switches: (save, change) => {
    const on = save.kites !== false;
    return [{
      key: 'kites', drawing: 'kite', label: 'Kites', help: 'A kite shows the way.', on, state: on ? 'On' : 'Off',
      onToggle: () => change({ kites: !on }),
    }];
  },
};

const keysOf = (ui) => ui.all().filter((node) => node.getAttribute('role') === 'switch').map((node) => node.getAttribute('data-key'));

test('a switch of the game stands after the others, on the first page and under accessibility', () => {
  const ui = setUp({ look });
  ui.settings.open('settings');
  assert.deepEqual(keysOf(ui), ['sound', 'readAloud', 'calm', 'leftHanded', 'kites']);
  assert.ok([...ui.find('kites').walk()].some((node) => node.getAttribute('class') === 'settings-icon settings-icon--kite'), 'the game’s own drawing');
  ui.press('kites');
  assert.deepEqual(ui.app.changes.at(-1), { kites: false });
  assert.equal(ui.find('kites').getAttribute('aria-checked'), 'false');
  assert.equal(ui.document.activeElement, ui.find('kites'), 'the focus stays on the switch');
  ui.enterCorner('access');
  assert.deepEqual(keysOf(ui), ['sound', 'readAloud', 'calm', 'leftHanded', 'kites']);
  assert.equal(ui.find('kites').getAttribute('aria-checked'), 'false');
});

test('a game may offer its own picture qualities, in its order', () => {
  const ui = setUp({ look: { qualities: [{ id: 'auto', text: 'settings.qualityAuto' }, { id: 'tiny', text: 'settings.tiny' }] } });
  ui.settings.open('settings');
  ui.enterCorner('game');
  const keys = ui.all().map((node) => node.getAttribute('data-key')).filter((key) => key?.startsWith('quality-'));
  assert.deepEqual(keys, ['quality-auto', 'quality-tiny']);
  assert.match(ui.text(), /Tiny/);
  ui.press('quality-tiny');
  assert.equal(ui.app.save.quality, 'tiny');
  assert.equal(ui.find('quality-tiny').getAttribute('aria-pressed'), 'true');
});

test('a game may count its breaks its own way', () => {
  const save = freshSave();
  const ui = setUp({ save, look: { breaks: [0, 1, 2] } });
  ui.settings.open('settings');
  ui.enterCorner();
  const keys = ui.all().map((node) => node.getAttribute('data-key')).filter((key) => key?.startsWith('break-'));
  assert.deepEqual(keys, ['break-0', 'break-1', 'break-2']);
  ui.press('break-1');
  assert.equal(ui.app.save.parental.breakEvery, 1);
});

test('a save from a newer version has its own warning, only when saving does not work', () => {
  const warning = (options) => {
    const ui = setUp(options);
    ui.settings.open('settings');
    ui.enterCorner('saves');
    return ui.all().find((node) => node.className === 'settings-warning')?.textContent ?? '';
  };
  assert.match(warning({ stores: false, newer: true }), /newer version/);
  assert.match(warning({ stores: false, newer: false }), /cannot save progress/);
  assert.match(warning({ stores: false }), /cannot save progress/);
  assert.equal(warning({ stores: true, newer: true }), '');
});

test('a game puts its own parts under "The game", after the quality', () => {
  const ui = setUp({
    look: { gameMore: (screen) => [el('button', { 'data-key': 'own-thing', onClick: () => screen.change({ own: true }) })] },
  });
  ui.settings.open('settings');
  ui.enterCorner('game');
  assert.ok(ui.find('own-thing'));
  ui.press('own-thing');
  assert.deepEqual(ui.app.changes.at(-1), { own: true });
});
