/** The shared words of a level are whole in every language (ui/play/messages.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES } from '../../../src/i18n/locale-list.js';
import messages from '../../../src/ui/play/messages.js';

test('every language has every word', () => {
  assert.deepEqual(Object.keys(messages).sort(), LOCALES.map((locale) => locale.id).sort());
  for (const [locale, words] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(words), Object.keys(messages.en), locale);
    for (const [name, value] of Object.entries(words)) assert.ok(value.trim(), `${locale} ${name}`);
  }
});
