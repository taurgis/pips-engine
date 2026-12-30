/** The web and the app have the same names, and the app does none of it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/files.mjs';
import * as app from '../../src/platform/shell.app.js';
import * as web from '../../src/platform/shell.web.js';

test('both files export the same names, of the same kind', () => {
  const kinds = (shell) => Object.fromEntries(Object.entries(shell).map(([name, value]) => [name, typeof value]));
  assert.deepEqual(kinds(app), kinds(web));
});

test('what the web one returns, the app one returns too', () => {
  const page = { addEventListener() {}, matchMedia: () => ({ matches: false }) };
  assert.deepEqual(Object.keys(app.createInstall({})), Object.keys(web.createInstall({ win: /** @type {any} */ (page), nav: /** @type {any} */ ({}) })));
  assert.deepEqual(Object.keys(app.createCrashReports({})), Object.keys(web.createCrashReports({})));
});

test('in an app there are no reports, nothing to install, no new version and no link out', async () => {
  const reports = app.createCrashReports({ dsn: 'https://k@o0.ingest.example/1', loadSdk: () => { throw new Error('must not load'); } });
  assert.equal(reports.available(), false);
  assert.equal(await reports.set(true), false);
  reports.watch({ target: { addEventListener() { throw new Error('must not listen'); } } })();
  assert.equal(app.createInstall().way(), 'installed');
  assert.doesNotThrow(() => app.startUpdates({}).applyUpdate());
  assert.equal(app.startUpdates({}).makeRoom(), false);
  assert.equal(await app.requestPersistentStorage({}), false);
  assert.equal(app.linksOut, false);
  assert.equal(web.linksOut, true);
});

test('a build with the condition "app" gets the app one, any other the web one', () => {
  const { exports } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const shell = exports['./platform/shell.js'];
  assert.deepEqual(Object.keys(shell), ['types', 'app', 'default']);
  assert.deepEqual([shell.app, shell.default], ['./src/platform/shell.app.js', './src/platform/shell.web.js']);
  const names = Object.keys(exports);
  assert.ok(names.indexOf('./platform/shell.js') < names.indexOf('./*.js'), 'before the pattern that would take it');
});
