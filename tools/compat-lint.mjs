/**
 * Browser floor of the games: Safari/iOS 15 (also Chrome/Edge 111, Firefox 114).
 * Checks src/ and the gallery, and after `npm run pages` its bundle: no APIs or
 * CSS newer than Safari 15, CSS without nesting, ES2021 without top-level await.
 *
 * Run: npm run lint:compat [distDir]
 */
import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';
import { checkCss, checkJs, checkTargets, hasTopLevelAwait, read, stripComments, walk } from './check/compat-bans.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, process.argv[2] ?? 'dist');
const failures = [];
const fail = (message) => failures.push(message);

/** The files a game takes (src/) and the gallery. */
function checkSources() {
  for (const dir of ['src', 'gallery']) {
    for (const file of walk(join(root, dir), '.js')) checkJs(relative(root, file), stripComments(read(file)), fail);
    for (const file of walk(join(root, dir), '.css')) checkCss(relative(root, file), read(file), fail);
  }
  for (const file of walk(join(root, 'src'), '.js')) {
    try {
      acorn.parse(read(file), { ecmaVersion: 2021, sourceType: 'module' });
    } catch (error) {
      fail(`${relative(root, file)}: not ES2021: ${error.message}`);
    }
  }
  checkTargets(root, fail);
}

function checkBundle() {
  if (!existsSync(join(dist, 'index.html'))) return fail('dist/index.html is missing. Run npm run pages first.');
  for (const file of walk(dist, '.js')) {
    const label = relative(root, file);
    const source = read(file);
    try {
      const tree = acorn.parse(source, { ecmaVersion: 2021, sourceType: 'module' });
      if (hasTopLevelAwait(tree)) fail(`${label}: top-level await`);
    } catch (error) {
      fail(`${label}: not ES2021: ${error.message}`);
    }
    checkJs(label, source, fail); // not stripped: comment removal breaks minified code
  }
  for (const file of walk(dist, '.css')) checkCss(relative(root, file), read(file), fail);
  return undefined;
}

checkSources();
checkBundle();

if (failures.length) {
  console.error('COMPAT LINT FAILURES (floor: Safari/iOS 15):');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log('COMPAT LINT OK: floor Safari/iOS 15, sources and bundle checked');
