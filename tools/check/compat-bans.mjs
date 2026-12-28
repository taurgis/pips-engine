/**
 * What Safari/iOS 15 does not have, and how a file is held against it. Used by
 * the compat lint of the games (compat.mjs) and of the engine.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const read = (file) => readFileSync(file, 'utf8');
export const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');

export function walk(dir, extension, out = []) {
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

/** `fail` is told every line that does not hold. */
export function checkJs(label, text, fail) {
  for (const [pattern, name] of JS_BANS) {
    if (pattern.test(text)) fail(`${label}: newer than Safari 15: ${name}`);
  }
}

export function checkCss(label, source, fail) {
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

export function hasTopLevelAwait(node) {
  if (!node || typeof node.type !== 'string') return false;
  if (node.type === 'AwaitExpression' || (node.type === 'ForOfStatement' && node.await)) return true;
  if (/Function/.test(node.type)) return false;
  return Object.values(node).some((value) => (Array.isArray(value)
    ? value.some(hasTopLevelAwait) : hasTopLevelAwait(value)));
}

/** Whether vite.config.js builds for the floor. */
export function checkTargets(root, fail) {
  const targets = read(join(root, 'vite.config.js')).match(/target:\s*\[([^\]]+)\]/)?.[1] ?? '';
  if (!targets.includes('safari15') || !/es20(15|16|17|18|19|20|21)\b/.test(targets)) {
    fail('vite.config.js: build.target must hold safari15 and at most es2021');
  }
}
