/** The checks that the games take (tools/check/), each on a game of a few lines. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as acorn from 'acorn';
import { checkCompat } from 'pips-engine/check/compat.mjs';
import { runLicenseCheck } from 'pips-engine/check/licenses.mjs';
import { privacyPageIn } from 'pips-engine/check/privacy.mjs';
import { PORT } from 'pips-engine/check/screens.mjs';
import { filesIn } from '../helpers/files.mjs';

/** A folder holding `files` (path to text). */
function folder(files) {
  const root = mkdtempSync(join(tmpdir(), 'pips-check-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const SHELL = '<meta content="viewport-fit=cover"><noscript></noscript><div id="loading"></div><div id="unsupported"></div>'
  + '<script src="./unsupported.js"></script><script type="module" src="./assets/a.js"></script>';
const GAME = {
  'index.html': SHELL,
  'vite.config.js': "export default { build: { target: ['es2021', 'safari15'] } };",
  'public/unsupported.js': 'var a = 1;',
  'src/main.js': 'window.__PIP_UNSUPPORTED__;',
  'src/a.css': '.a { color: red; }',
  'dist/index.html': SHELL,
  'dist/unsupported.js': 'var a = 1;',
  'dist/assets/a.js': 'export const a = 1;',
  'dist/sw.js': 'self.list=[{url:"index.html",revision:"1"}];',
  'dist/manifest.webmanifest': '{"icons":[]}',
};
const compat = (changed) => {
  const root = folder({ ...GAME, ...changed });
  return checkCompat({ root, dist: join(root, 'dist'), acorn });
};

test('the compat check passes a game on the floor', () => {
  assert.deepEqual(compat({}), []);
});

test('the compat check finds what Safari 15 does not have, in the sources and in the build', () => {
  const found = compat({
    'src/b.js': 'structuredClone(1);',
    'src/a.css': '.a:has(b) { color: red; }',
    'dist/assets/a.js': 'await 1;',
    'public/unsupported.js': 'const a = 1;',
  });
  for (const said of [/src\/b\.js: .*structuredClone/, /src\/a\.css: .*:has/, /dist\/assets\/a\.js: not ES2021/, /public\/unsupported\.js: not ES5/]) {
    assert.ok(found.some((line) => said.test(line)), `${said} in ${found.join(' | ')}`);
  }
});

test('the licence check asks for the notices where the game keeps them', () => {
  const rootDir = folder({
    'package-lock.json': '{"packages":{"node_modules/x":{"version":"1","license":"GPL-3.0"}}}',
    'public/THIRD_PARTY_NOTICES.txt': 'none\n',
  });
  const { failures } = runLicenseCheck({ rootDir, lockfileOnly: true });
  assert.ok(failures.some((line) => line.includes('GPL-3.0')), failures.join(' | '));
  assert.ok(failures.some((line) => line.includes('public/THIRD_PARTY_NOTICES.txt')), failures.join(' | '));
});

test('the privacy page says only what the build does', () => {
  const root = folder({
    'page.html': '<!--sections-->\n',
    'west.html': '<!--crash-->sent to <!--us-->the US<!--/us--><!--eu-->the EU<!--/eu--><!--/crash--><!--nocrash-->nothing is sent<!--/nocrash-->\n',
    'middle.html': '',
    'asia.html': '',
  });
  const dir = pathToFileURL(`${root}/`);
  assert.equal(privacyPageIn(dir).trim(), 'nothing is sent');
  assert.equal(privacyPageIn(dir, 'https://k@o1.ingest.de.sentry.io/1').trim(), 'sent to the EU');
  assert.throws(() => privacyPageIn(dir, 'https://k@sentry.example.org/1'), /cannot say where/);
});

test('a game can import every check by its path', async () => {
  for (const file of filesIn('tools/check', ['.mjs'])) await import(`pips-engine/${file.slice('tools/'.length)}`);
});

test('the screen check serves a game on a port that a browser opens', () => {
  // From the list of ports that browsers refuse (Fetch, "bad port"), those near where a preview runs.
  assert.ok(![4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080].includes(PORT));
});
