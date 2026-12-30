/** Two dialogs over each other. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isDialogOpen, openDialog } from '../../../src/ui/base/dialog.js';
import { installDom } from '../../../testing/fake-dom.js';

function page() {
  const document = installDom();
  const opener = document.createElement('button');
  document.body.append(opener);
  opener.focus();
  return { document, opener, escape: () => document.dispatch('keydown', { key: 'Escape' }) };
}

test('Escape closes the upper dialog only, one at a time', () => {
  const { escape } = page();
  const closed = [];
  openDialog({ label: 'lower', closeLabel: 'close', onClose: () => closed.push('lower') });
  openDialog({ label: 'upper', closeLabel: 'close', onClose: () => closed.push('upper') });
  escape();
  assert.deepEqual(closed, ['upper']);
  assert.equal(isDialogOpen(), true);
  escape();
  assert.deepEqual(closed, ['upper', 'lower']);
  assert.equal(isDialogOpen(), false);
});

test('a dialog that opens another as it closes: that one keeps the focus, and gives it back to the opener', () => {
  const { document, opener, escape } = page();
  let second = null;
  openDialog({
    label: 'first',
    closeLabel: 'close',
    initialFocus: (card) => card,
    onClose: () => { second = openDialog({ label: 'second', closeLabel: 'close', initialFocus: (card) => card }); },
  });
  escape();
  assert.ok(second);
  assert.equal(document.activeElement, second.card);
  second.close();
  assert.equal(document.activeElement, opener);
});
