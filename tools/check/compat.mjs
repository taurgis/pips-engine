/**
 * Browser floor of a game: Safari/iOS 15 (also Chrome/Edge 111, Firefox 114).
 * Checks sources and, after `npm run build`, the bundle:
 *  - unsupported.js, the game's own or the engine's in the build, parses as ES5;
 *  - no APIs or CSS newer than Safari 15, and CSS without nesting;
 *  - index.html keeps the unsupported fallback before the module script;
 *  - the bundle parses as ES2021 without top-level await, and dist/ is complete.
 *
 * A game's tools/compat-lint.mjs calls `compatCli` with its own acorn.
 */
import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCss, checkJs, checkTargets, hasTopLevelAwait, read, stripComments, walk } from './compat-bans.mjs';

function checkEs5(acorn, label, source, fail) {
  try {
    acorn.parse(source, { ecmaVersion: 5, sourceType: 'script' });
  } catch (error) {
    fail(`${label}: not ES5: ${error.message}`);
  }
}

function checkShell(label, html, fail) {
  const fallback = html.match(/<script[^>]*src=["'][^"']*unsupported\.js["'][^>]*>/);
  const bundle = html.match(/<script[^>]*type=["']module["'][^>]*>/);
  if (!fallback) fail(`${label}: <script src="./unsupported.js"> is missing`);
  else if (/\b(async|defer)\b/.test(fallback[0])) fail(`${label}: unsupported.js may not be async or defer`);
  if (!bundle) fail(`${label}: the module script is missing`);
  else if (/\basync\b/.test(bundle[0])) fail(`${label}: the module script may not be async`);
}

function checkSources(root, acorn, fail) {
  const src = join(root, 'src');
  for (const file of walk(src, '.js')) checkJs(relative(root, file), stripComments(read(file)), fail);
  for (const file of walk(src, '.css')) checkCss(relative(root, file), read(file), fail);
  // A game that takes the script from the engine (tools/page/plugin.mjs) has no file of its own; the build's is checked below.
  if (existsSync(join(root, 'public/unsupported.js'))) checkEs5(acorn, 'public/unsupported.js', read(join(root, 'public/unsupported.js')), fail);

  const html = read(join(root, 'index.html'));
  checkShell('index.html', html, fail);
  for (const id of ['loading', 'unsupported']) {
    if (!html.includes(`id="${id}"`)) fail(`index.html: #${id} is missing`);
  }
  for (const needed of ['viewport-fit=cover', '<noscript>']) {
    if (!html.includes(needed)) fail(`index.html: ${needed} is missing`);
  }
  for (const match of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) checkCss('index.html <style>', match[1], fail);
  if (!read(join(root, 'src/main.js')).includes('__PIP_UNSUPPORTED__')) {
    fail('src/main.js: the __PIP_UNSUPPORTED__ guard is missing');
  }
  checkTargets(root, fail);
}

function checkBundle(root, dist, acorn, fail) {
  for (const needed of ['index.html', 'unsupported.js', 'sw.js', 'manifest.webmanifest']) {
    if (!existsSync(join(dist, needed))) return fail(`dist/${needed} is missing. Run npm run build first.`);
  }
  for (const file of walk(dist, '.js')) {
    const label = relative(root, file);
    const source = read(file);
    const isModule = label.includes('assets');
    try {
      const tree = acorn.parse(source, { ecmaVersion: 2021, sourceType: isModule ? 'module' : 'script' });
      if (isModule && hasTopLevelAwait(tree)) fail(`${label}: top-level await`);
    } catch (error) {
      fail(`${label}: not ES2021: ${error.message}`);
    }
    checkJs(label, source, fail); // not stripped: comment removal breaks minified code
  }
  for (const file of walk(dist, '.css')) checkCss(relative(root, file), read(file), fail);
  checkShell('dist/index.html', read(join(dist, 'index.html')), fail);
  checkEs5(acorn, 'dist/unsupported.js', read(join(dist, 'unsupported.js')), fail);

  const worker = read(join(dist, 'sw.js'));
  const precached = [...worker.matchAll(/\{url:"([^"]+)",revision:/g)].map((match) => match[1]);
  if (!precached.length) fail('dist/sw.js: the precache list is empty');
  if (new Set(precached).size !== precached.length) fail('dist/sw.js: a file is precached twice');
  const manifest = JSON.parse(read(join(dist, 'manifest.webmanifest')));
  for (const file of [...precached, ...manifest.icons.map((icon) => icon.src)]) {
    if (!existsSync(join(dist, file))) fail(`dist/${file} is listed but missing`);
  }
  return undefined;
}

/** Every line that does not hold, for the game in `root` with its build in `dist`. */
export function checkCompat({ root, dist, acorn }) {
  const failures = [];
  const fail = (message) => failures.push(message);
  checkSources(root, acorn, fail);
  checkBundle(root, dist, acorn, fail);
  return failures;
}

/** The command line: `[distDir]`. `root` is the URL of the game. */
export function compatCli({ root: url, acorn, argv = process.argv.slice(2) }) {
  const root = fileURLToPath(url);
  const failures = checkCompat({ root, dist: resolve(root, argv[0] ?? 'dist'), acorn });
  if (failures.length) {
    console.error('COMPAT LINT FAILURES (floor: Safari/iOS 15):');
    for (const failure of failures) console.error(`  ${failure}`);
    process.exit(1);
  }
  console.log('COMPAT LINT OK: floor Safari/iOS 15, sources and bundle checked');
}
