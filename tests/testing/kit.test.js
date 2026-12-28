/** The test kit of testing/: it makes tests, and nothing of the engine leans on it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repository } from '../../testing/files.mjs';

const { root, filesIn } = repository(new URL('../../', import.meta.url));

test('every function of the kit that makes tests makes at least one', () => {
  const counts = JSON.parse(execFileSync(process.execPath, [fileURLToPath(new URL('count.mjs', import.meta.url))], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  assert.ok(Object.keys(counts).length >= 19, `${Object.keys(counts)}`);
  assert.deepEqual(Object.entries(counts).filter(([, made]) => !made), []);
});

test('nothing in src/ imports the test kit or a tool', () => {
  const wrong = filesIn('src', ['.js']).filter((file) => /from\s+'[^']*\/(testing|tools)\//.test(readFileSync(join(root, file), 'utf8')));
  assert.deepEqual(wrong, []);
});
