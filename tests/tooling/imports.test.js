/** The rules of the engine (docs/plan.md section 3) that a test can see. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { filesIn, root } from '../helpers/files.mjs';

const source = (file) => readFileSync(join(root, file), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');
const importsOf = (text) => [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)].map((m) => m[1]);
const files = () => filesIn('src', ['.js']);

test('src/ imports only itself and three, never a game', () => {
  const wrong = files().flatMap((file) => importsOf(source(file))
    .filter((specifier) => (specifier.startsWith('.')
      ? !posix.join(posix.dirname(file), specifier).startsWith('src/')
      : specifier !== 'three' && !specifier.startsWith('three/')))
    .map((specifier) => `${file} imports ${specifier}`));
  assert.deepEqual(wrong, []);
});

test('the engine never names a game', () => {
  const named = files().filter((file) => /fireflies|wind-?ups|penguins|starfish|burrow|sunfair|\bforts\b/i.test(source(file)));
  assert.deepEqual(named, []);
});

/** These draw on a page, so they have the DOM; nothing else in fox/ and look/ does. */
const ON_A_PAGE = ['src/look/Engine.js', 'src/look/warm.js'];

test('fox/, look/, creatures/, world/ and shared/ use no DOM, no storage and no Math.random()', () => {
  const wrong = files().filter((file) => /^src\/(fox|look|creatures|world|shared)\//.test(file))
    .filter((file) => (ON_A_PAGE.includes(file) ? /\blocalStorage\s*[.[]|Math\.random/ : /\b(document|window|navigator|localStorage)\s*[.[]|Math\.random/)
      .test(source(file)));
  assert.deepEqual(wrong, []);
});

test('audio/, ui/, i18n/, platform/ and app/ import no three, also not through another file', () => {
  // An app loads these before any picture, and a tool may load them without one.
  const wrong = [];
  for (const start of files().filter((file) => /^src\/(audio|ui|i18n|platform|app)\//.test(file))) {
    const seen = new Set([start]);
    for (const file of seen) {
      for (const specifier of importsOf(source(file))) {
        if (specifier.startsWith('.')) seen.add(posix.join(posix.dirname(file), specifier));
        else if (specifier === 'three' || specifier.startsWith('three/')) wrong.push(`${start} reaches ${specifier} through ${file}`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test('every file of audio/ loads where there is no window', () => {
  // Node has none: importing must not ask for one.
  return Promise.all(files().filter((file) => file.startsWith('src/audio/')).map((file) => import(join(root, file))));
});
