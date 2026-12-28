/** What the engine puts in a game's page and build (tools/page/). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { unsupportedScript } from '../../tools/page/plugin.mjs';
import { manifest, offline } from '../../tools/page/install.mjs';
import { unsupportedRules } from '../../testing/page-rules.js';

unsupportedRules({ script: () => unsupportedScript('Test') });

test('the script for old browsers says the game it is in, and a game may say its own words', () => {
  const plain = unsupportedScript('Test');
  assert.match(plain, /Pip’s Test/);
  assert.doesNotMatch(plain, /__NAME__|__WARNS__/);
  assert.doesNotMatch(plain, /^\s*(import|export)\s|=>|`|\blet\b|\bconst\b/m);
  assert.match(unsupportedScript('Test', { words: { es: { reload: 'Recargar' } } }), /Recargar/);
  assert.match(unsupportedScript('Test', { app: true }), /WebView/);
});

test('the manifest and the worker: what a game does not give is not in the object', () => {
  const made = manifest({ folder: 'a', name: 'Pip’s A', shortName: 'A', description: 'a', colour: '#000000', screenshots: [] });
  assert.deepEqual([made.id, made.start_url, made.scope], ['/a/', './', './']);
  assert.equal('runtimeCaching' in offline(), false);
  assert.equal(offline({ maxMB: 6 }).maximumFileSizeToCacheInBytes, 6 * 1024 * 1024);
});
