/**
 * Browser floor of the games: Safari/iOS 15 (also Chrome/Edge 111, Firefox 114).
 * Checks src/ and the gallery, and after `npm run pages` its bundle: no APIs or
 * CSS newer than Safari 15, CSS without nesting, ES2021 without top-level await.
 *
 * Run: npm run lint:compat [distDir]
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, process.argv[2] ?? 'dist');
const failures = [];
const fail = (message) => failures.push(message);
const read = (file) => readFileSync(file, 'utf8');
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');

function walk(dir, extension, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, extension, out);
    else if (entry.name.endsWith(extension)) out.push(path);
  }
  return out;
}

const JS_BANS = [
  [/\bstructuredClone\s*\(/, 'structuredClone'],
  [/\.(findLast|findLastIndex|toSorted|toReversed|toSpliced)\s*\(/, 'array method from Safari 15.4 or 16'],
  [/\bArray\.fromAsync\s*\(/, 'Array.fromAsync'],
  [/\bcrypto\.randomUUID\s*\(/, 'crypto.randomUUID'],
  [/\.showModal\s*\(/, '<dialog>.showModal'],
  [/\b(Object|Map)\.groupBy\s*\(/, 'groupBy'],
  [/\bPromise\.withResolvers\s*\(/, 'Promise.withResolvers'],
  [/\.(symmetricDifference|isSubsetOf|isSupersetOf|isDisjointFrom)\s*\(/, 'new Set methods'],
  [/\bIterator\.from\s*\(/, 'iterator helpers'],
  [/\bRegExp\.escape\s*\(/, 'RegExp.escape'],
  // The bundler turns such a literal into RegExp('…'), which only throws when it
  // runs, so parsing the bundle does not find it.
  [/\(\?<[=!]/, 'regular expression lookbehind (Safari 16.4)'],
];

const CSS_BANS = [
  [/\btext-wrap\s*:/, 'text-wrap'],
  [/light-dark\s*\(/, 'light-dark()'],
  [/@starting-style\b/, '@starting-style'],
  [/\bfield-sizing\s*:/, 'field-sizing'],
  [/\b\d+(\.\d+)?(dvh|svh|lvh|dvw|svw|lvw)\b/, 'dvh/svh units'],
  [/:has\(/, ':has()'],
  [/@container\b/, 'container queries'],
  [/color-mix\s*\(|oklch\s*\(/, 'color-mix() or oklch()'],
];

function checkJs(label, text) {
  for (const [pattern, name] of JS_BANS) {
    if (pattern.test(text)) fail(`${label}: newer than Safari 15: ${name}`);
  }
}

function checkCss(label, source) {
  const css = stripComments(source);
  for (const [pattern, name] of CSS_BANS) {
    if (pattern.test(css)) fail(`${label}: newer than Safari 15: ${name}`);
  }
  if (/backdrop-filter/.test(css) && !/-webkit-backdrop-filter/.test(css)) {
    fail(`${label}: backdrop-filter needs the -webkit- prefix too`);
  }
  const atRules = []; // one entry per open block
  let selector = '';
  for (const char of css) {
    if (char === '{') {
      if (atRules.length && !atRules[atRules.length - 1]) fail(`${label}: CSS nesting at "${selector.trim()}"`);
      atRules.push(selector.trim().startsWith('@'));
      selector = '';
    } else if (char === '}' || char === ';') {
      if (char === '}') atRules.pop();
      selector = '';
    } else {
      selector += char;
    }
  }
}

/** The files a game takes (src/) and the gallery. */
function checkSources() {
  for (const dir of ['src', 'gallery']) {
    for (const file of walk(join(root, dir), '.js')) checkJs(relative(root, file), stripComments(read(file)));
    for (const file of walk(join(root, dir), '.css')) checkCss(relative(root, file), read(file));
  }
  for (const file of walk(join(root, 'src'), '.js')) {
    try {
      acorn.parse(read(file), { ecmaVersion: 2021, sourceType: 'module' });
    } catch (error) {
      fail(`${relative(root, file)}: not ES2021: ${error.message}`);
    }
  }
  const targets = read(join(root, 'vite.config.js')).match(/target:\s*\[([^\]]+)\]/)?.[1] ?? '';
  if (!targets.includes('safari15') || !/es20(15|16|17|18|19|20|21)\b/.test(targets)) {
    fail('vite.config.js: build.target must hold safari15 and at most es2021');
  }
}

function hasTopLevelAwait(node) {
  if (!node || typeof node.type !== 'string') return false;
  if (node.type === 'AwaitExpression' || (node.type === 'ForOfStatement' && node.await)) return true;
  if (/Function/.test(node.type)) return false;
  return Object.values(node).some((value) => (Array.isArray(value)
    ? value.some(hasTopLevelAwait) : hasTopLevelAwait(value)));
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
    checkJs(label, source); // not stripped: comment removal breaks minified code
  }
  for (const file of walk(dist, '.css')) checkCss(relative(root, file), read(file));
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
