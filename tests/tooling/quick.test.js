/** The quick check of a game: which tests belong to a change (tools/check/quick.mjs, testing/part.mjs). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { changedFiles, importsOf, partsOf, pick, takesPart, testsFor } from '../../tools/check/quick.mjs';
import { casesOf, partOnly } from '../../testing/part.mjs';

const TESTS = [
  'tests/app/game.test.js', 'tests/core/rules.test.js', 'tests/render/scene/play.test.js',
  'tests/render/swim/clip.test.js', 'tests/tooling/imports.test.js', 'tests/ui/play/card.test.js',
];
const IMPORTS = 'tests/tooling/imports.test.js';

test('a changed file runs the tests of its folder, and those of the whole repository', () => {
  assert.deepEqual(pick(['src/core/rules.js'], TESTS), ['tests/core/rules.test.js', IMPORTS]);
  assert.deepEqual(pick(['src/main.js'], TESTS), ['tests/app/game.test.js', IMPORTS]);
  assert.deepEqual(pick(['src/render/swim/pool.js'], TESTS), ['tests/render/swim/clip.test.js', IMPORTS]);
  assert.deepEqual(pick(['docs/plan.md'], TESTS), [IMPORTS]);
});

test('a folder without tests of its own takes the nearest above, never all of them', () => {
  const render = ['tests/render/scene/play.test.js', 'tests/render/swim/clip.test.js', IMPORTS];
  assert.deepEqual(pick(['src/render/water/foam.js'], TESTS), render);
  assert.deepEqual(pick(['src/ui/make/index.js'], TESTS), [IMPORTS, 'tests/ui/play/card.test.js']);
  for (const file of ['src/audio/effects.js', 'tests/e2e/play.e2e.mjs', 'tests/drafts.js']) {
    assert.deepEqual(pick([file], TESTS), [IMPORTS], file);
  }
});

test('a test that imports a changed file runs, wherever the file stands', () => {
  const imports = (file) => (file === 'tests/app/game.test.js' ? ['src/ui/play/card.js'] : []);
  assert.deepEqual(pick(['src/ui/play/card.js'], TESTS, { imports }), ['tests/app/game.test.js', IMPORTS, 'tests/ui/play/card.test.js']);
});

test('the contracts, the shared facts, the packages and the test helpers run every test', () => {
  for (const file of ['src/contracts.js', 'src/contracts-sound.js', 'src/contracts/picture.js', 'src/shared/floe.js',
    'package.json', 'package-lock.json', 'vite.config.js', 'tests/helpers/fake.js']) {
    assert.deepEqual(pick([file], TESTS), TESTS, file);
  }
});

test('a game says for itself what runs everything, and what runs every time', () => {
  const game = { everything: /^art\//, always: ['tests/app/'] };
  assert.deepEqual(pick(['art/kit/bark.js'], TESTS, game), TESTS);
  assert.deepEqual(pick(['src/shared/floe.js'], TESTS, game), ['tests/app/game.test.js']);
});

test('a changed test runs itself, a helper its folder, and a tool its own tests', () => {
  assert.equal(testsFor('tests/core/rules.test.js'), 'tests/core/rules.test.js');
  assert.equal(testsFor('tests/render/scene/fake.js'), 'tests/render/scene/');
  assert.equal(testsFor('tools/clip/ways.mjs'), 'tests/tools/clip/');
  assert.equal(testsFor('tools/levels.mjs'), 'tests/tools/');
  assert.equal(testsFor('public/robots.txt'), '');
});

/** A folder of its own with these files. */
function folder(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'pips-quick-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(join(root, dirname(file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return root;
}

test('what a test imports is read, also through the helpers in tests/', (t) => {
  const root = folder(t, {
    'tests/render/a.test.js': "import { a } from '../../src/a.js';\nimport { b } from './fake.js';\nconst c = await import('../../src/c.js');\n",
    'tests/render/fake.js': "export { d } from '../../src/d.js';\nimport '../../src/e.css';\nimport x from 'three';\n",
  });
  assert.deepEqual(importsOf(root, 'tests/render/a.test.js'),
    ['src/a.js', 'tests/render/fake.js', 'src/d.js', 'src/e.css', 'src/c.js']);
});

test('the changed files are those since the branch left its base, committed or not, and the new ones', (t) => {
  const root = folder(t, { 'kept.js': '1', 'old.js': 'a long enough line to be seen as moved\n', 'edited.js': '1' });
  // A commit hook points git at its own repository: this one is another.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@localhost', '-c', 'commit.gpgsign=false', ...args], { cwd: root, env, stdio: 'pipe' });
  git('init', '--quiet', '--initial-branch=main');
  git('add', '.');
  git('commit', '--quiet', '-m', 'start');
  git('checkout', '--quiet', '-b', 'work');
  git('mv', 'old.js', 'moved.js');
  git('commit', '--quiet', '-m', 'moved');
  writeFileSync(join(root, 'edited.js'), '2');
  writeFileSync(join(root, 'new.js'), '1');
  const before = process.env.GIT_DIR;
  delete process.env.GIT_DIR;
  t.after(() => { if (before !== undefined) process.env.GIT_DIR = before; });
  assert.deepEqual(changedFiles(root, 'main').sort(), ['edited.js', 'moved.js', 'new.js', 'old.js']);
  assert.deepEqual(changedFiles(root, 'no-such-branch').sort(), ['edited.js', 'new.js']);
});

test('a long test file is not run whole, unless what it measures, the file or a helper beside it changed', () => {
  const long = [['tests/render/swim/clip.test.js', ['tools/clip/', 'src/render/swim/gap']], 'tests/core/rules.test.js'];
  const all = ['tests/render/swim/clip.test.js', 'tests/core/rules.test.js'];
  assert.deepEqual(partsOf(['src/shared/floe.js'], long), all);
  assert.deepEqual(partsOf(['src/render/swim/gap.js'], long), ['tests/core/rules.test.js']);
  assert.deepEqual(partsOf(['tests/core/rules.test.js'], long), ['tests/render/swim/clip.test.js']);
  assert.deepEqual(partsOf(['tests/render/swim/fake.js'], long), ['tests/core/rules.test.js']);
});

test('a long file that asks for its part runs one, the others are left out', (t) => {
  const root = folder(t, {
    'tests/a.test.js': "import { casesOf } from 'pips-engine/testing/part.mjs';\n",
    'tests/b.test.js': "import { partOnly } from './helpers/part.mjs';\n",
    'tests/c.test.js': "import { d } from '../src/d.js';\n",
  });
  assert.deepEqual(['tests/a.test.js', 'tests/b.test.js', 'tests/c.test.js'].map((file) => takesPart(root, file)), [true, true, false]);
});

test('a test file takes a part of its cases only when the quick check asks it to', (t) => {
  const before = process.env.PIP_QUICK_PART;
  t.after(() => { if (before === undefined) delete process.env.PIP_QUICK_PART; else process.env.PIP_QUICK_PART = before; });
  const url = 'file:///game/tests/render/swim/clip.test.js';
  const cases = Array.from({ length: 25 }, (_, i) => i);
  delete process.env.PIP_QUICK_PART;
  assert.equal(partOnly(url), false);
  assert.deepEqual(casesOf(url, cases), cases);
  process.env.PIP_QUICK_PART = 'tests/render/swim/clip.test.js,tests/core/rules.test.js';
  assert.equal(partOnly(url), true);
  assert.deepEqual(casesOf(url, cases), [0, 10, 20]);
  assert.deepEqual(casesOf(url, cases, 12), [0, 12, 24]);
  assert.equal(partOnly('file:///game/tests/render/swim/other.test.js'), false);
});
