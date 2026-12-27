/** What a game gets when it takes the engine from GitHub. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { filesIn, root } from '../helpers/files.mjs';
import { staleTypes } from '../../tools/types.mjs';

const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('npm has nothing to run when a game installs the engine', () => {
  // With one of these, npm installs the engine's tools and runs it in every game.
  const run = ['preinstall', 'install', 'postinstall', 'prepack', 'prepare', 'build'].filter((name) => name in manifest.scripts);
  assert.deepEqual(run, []);
  assert.equal(manifest.workspaces, undefined);
});

test('three is the game\'s own copy, at one exact version', () => {
  assert.equal(manifest.dependencies, undefined);
  assert.match(manifest.peerDependencies.three, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.devDependencies.three, manifest.peerDependencies.three);
});

test('a build of a game keeps the style sheets', () => {
  assert.ok(manifest.sideEffects.some((pattern) => pattern.endsWith('.css')));
});

test('a build of a game keeps what is imported only for what it does', () => {
  // `import './x.js'` takes no name from the module: a build drops it unless the manifest lists it.
  for (const file of filesIn('src', ['.js'])) {
    for (const [, target] of readFileSync(join(root, file), 'utf8').matchAll(/^import '(\.[^']+\.js)';/gm)) {
      const path = posix.join(posix.dirname(file), target);
      assert.ok(manifest.sideEffects.includes(`./${path}`), `${file} imports ${path} for its effect: list it in sideEffects`);
    }
  }
});

test('every file of src/ has its types, and a game can import it by its path', async () => {
  for (const file of filesIn('src', ['.js'])) {
    const path = file.slice('src/'.length);
    assert.ok(existsSync(join(root, 'types', path.replace(/\.js$/, '.d.ts'))), `no types for ${file}`);
    await import(`pips-engine/${path}`);
  }
});

test('types/ says what src/ says now (npm run types)', () => {
  assert.deepEqual(staleTypes(), []);
});
