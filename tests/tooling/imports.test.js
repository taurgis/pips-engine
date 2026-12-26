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
  const named = files().filter((file) => /fireflies|wind-?ups|penguins|starfish|burrow|sunfair|forts/i.test(source(file)));
  assert.deepEqual(named, []);
});

/** These draw on a page, so they have the DOM; nothing else in fox/ and look/ does. */
const ON_A_PAGE = ['src/look/Engine.js', 'src/look/warm.js'];

test('fox/ and look/ use no DOM, no storage and no Math.random()', () => {
  const wrong = files().filter((file) => /^src\/(fox|look|creatures|world)\//.test(file))
    .filter((file) => (ON_A_PAGE.includes(file) ? /\blocalStorage\s*[.[]|Math\.random/ : /\b(document|window|navigator|localStorage)\s*[.[]|Math\.random/)
      .test(source(file)));
  assert.deepEqual(wrong, []);
});
