/**
 * The quick check of a game (`npm run quick`, which its pre-commit hook runs): lint, types and dead code of
 * everything, and the tests that belong to what changed since the base branch. A long test file whose own
 * code did not change runs a part, where it knows how (`testing/part.mjs`), and is left out otherwise. GitHub
 * runs everything, on every pull request and push.
 *
 * Which tests belong to a changed file: those in the folder of the same name (`src/render/scene/x.js` has
 * `tests/render/scene/`), or in the nearest one above that has tests, and every test that imports the file.
 *
 * A game's tools/quick.mjs calls `quickCli` with what is its own.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repository } from '../../testing/files.mjs';

/** A change in one of these can break any test. */
export const EVERYTHING = /^(package(-lock)?\.json|vite\.config\.js|src\/contracts[\w-]*(\.js$|\/)|src\/shared\/|tests\/helpers\/)/;
/** Tests of the whole repository, which are fast: they run every time. */
export const ALWAYS = ['tests/tooling/'];

/** The folder of tests that belongs to a changed file, with a `/` at the end, or a test itself; '' for none. */
export function testsFor(file) {
  if (file.startsWith('tests/')) {
    if (file.endsWith('.test.js')) return file;
    // A helper right in tests/ would mean every test: those that import it are found by that.
    return posix.dirname(file) === 'tests' ? '' : `${posix.dirname(file)}/`;
  }
  const [top, ...rest] = file.split('/');
  if (top === 'src') return rest.length > 1 ? `tests/${posix.dirname(rest.join('/'))}/` : 'tests/app/';
  if (top === 'tools' || top === 'art') return rest.length > 1 ? `tests/${top}/${rest[0]}/` : `tests/${top}/`;
  if (top === 'measure') return 'tests/measure/';
  return '';
}

/** A relative path after `from`, `import` or `import(`. */
const SPECIFIER = /(?:\bfrom|\bimport)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;

/** What a test file imports from this repository, also through the helpers in tests/. */
export function importsOf(root, file, seen = new Set()) {
  let text = '';
  try { text = readFileSync(join(root, file), 'utf8'); } catch { return []; }
  const found = [];
  for (const [, specifier] of text.matchAll(SPECIFIER)) {
    const path = posix.join(posix.dirname(file), specifier);
    if (seen.has(path)) continue;
    seen.add(path);
    found.push(path);
    if (path.startsWith('tests/') && !path.endsWith('.test.js')) found.push(...importsOf(root, path, seen));
  }
  return found;
}

/**
 * Which of `tests` to run for these changed files.
 *
 * @param {string[]} changed @param {string[]} tests
 * @param {{ everything?: RegExp, always?: string[], imports?: (test: string) => string[] }} [game]
 */
export function pick(changed, tests, { everything = EVERYTHING, always = ALWAYS, imports = () => [] } = {}) {
  if (changed.some((file) => everything.test(file))) return tests;
  const under = (want) => tests.filter((test) => test === want || (want.endsWith('/') && test.startsWith(want)));
  const nearest = (want) => {
    // Not as far up as tests/ itself: that is everything.
    for (let folder = want; folder && folder !== 'tests/' && folder !== './'; folder = `${posix.dirname(folder)}/`) {
      if (under(folder).length) return under(folder);
    }
    return [];
  };
  const wanted = new Set([...always.flatMap(under), ...changed.flatMap((file) => nearest(testsFor(file)))]);
  const files = new Set(changed);
  return tests.filter((test) => wanted.has(test) || imports(test).some((path) => files.has(path)));
}

/**
 * The long test files that are not run whole for these changed files. `long` is a list of test files, each on
 * its own or as `[test file, [the starts of the paths it measures]]`. A change of the file, or of a helper
 * beside it, counts as a change of what it measures.
 *
 * @param {string[]} changed @param {(string | [string, string[]])[]} long @returns {string[]}
 */
export function partsOf(changed, long) {
  const beside = (file, test) => file === test || (posix.dirname(file) === posix.dirname(test) && !file.endsWith('.test.js'));
  return long
    .map((entry) => (typeof entry === 'string' ? { test: entry, own: [] } : { test: entry[0], own: entry[1] }))
    .filter(({ test, own }) => !changed.some((file) => beside(file, test) || own.some((start) => file.startsWith(start))))
    .map(({ test }) => test);
}

/** Whether a test file can take a part of its cases: it asks `testing/part.mjs`. */
export function takesPart(root, test) {
  return importsOf(root, test).some((path) => path.endsWith('/part.mjs')) || /['"]pips-engine\/testing\/part\.mjs['"]/.test(readFileSync(join(root, test), 'utf8'));
}

/** Every file that differs from where this branch left `base`, committed or not, and the new ones. */
export function changedFiles(root, base) {
  const git = (...args) => spawnSync('git', ['-c', 'core.quotePath=false', ...args], { cwd: root, encoding: 'utf8' }).stdout?.trim() ?? '';
  const from = git('merge-base', 'HEAD', base) || 'HEAD';
  const lines = [git('diff', '--name-only', '--no-renames', from), git('ls-files', '--others', '--exclude-standard')];
  return [...new Set(lines.join('\n').split('\n').filter(Boolean))];
}

/** A git hook points git at its own repository: a test that makes one of its own must not see that. */
function testEnv(parts) {
  const env = { ...process.env, PIP_QUICK_PART: parts.join(',') };
  for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX']) delete env[name];
  return env;
}

function run(root, label, command, args, env = process.env) {
  console.log(`quick: ${label}...`);
  const { status } = spawnSync(command, args, { cwd: root, stdio: 'inherit', env });
  if (status !== 0) process.exit(status ?? 1);
}

/**
 * `root` is the URL of the game, which has the scripts `lint`, `typecheck` and `deadcode`.
 *
 * `base`: the branch that work starts from. `everything`: a change in one of these runs every test.
 * `always`: the tests that run every time. `long`: see `partsOf`.
 */
export function quickCli({ root: url, base = 'origin/main', everything = EVERYTHING, always = ALWAYS, long = [] }) {
  const started = Date.now();
  const root = fileURLToPath(url);
  const { filesIn } = repository(url);
  for (const script of ['lint', 'typecheck', 'deadcode']) run(root, script, 'npm', ['run', '--silent', script]);
  const all = filesIn('tests', ['.test.js']);
  const changed = changedFiles(root, base);
  const chosen = pick(changed, all, { everything, always, imports: (test) => importsOf(root, test) });
  const short = partsOf(changed, long).filter((test) => chosen.includes(test));
  const parts = short.filter((test) => takesPart(root, test));
  const out = short.filter((test) => !parts.includes(test));
  if (short.length) console.log(`quick: long files that run a part: ${parts.length}, left out: ${out.length} (GitHub runs all of them)`);
  const running = chosen.filter((test) => !out.includes(test));
  const register = new URL('../../testing/register.mjs', import.meta.url).href;
  // Without a file, `node --test` would look for tests by itself.
  if (running.length) {
    run(root, `${running.length} of ${all.length} test files`, process.execPath,
      ['--import', register, '--test', '--test-concurrency=4', '--test-reporter=dot', ...running], testEnv(parts));
  }
  console.log(`quick: OK in ${Math.round((Date.now() - started) / 1000)} s`);
}
