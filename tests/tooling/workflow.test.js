/**
 * The workflow that the games share (.github/workflows/game.yml). A game's own
 * tests cannot read it, so what they relied on is held here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = readFileSync(new URL('../../.github/workflows/game.yml', import.meta.url), 'utf8');
/** The text of one job: its line, and every line indented under it. */
const job = (name) => workflow.match(new RegExp(`^  ${name}:\\n(?:(?:    .*)?\\n)+`, 'm'))?.[0] ?? '';

test('every part of the browser tests runs, and is told how many there are', () => {
  assert.match(job('e2e'), /part: \$\{\{ fromJSON\(inputs\.e2e-parts\) \}\}/);
  assert.match(job('e2e'), /PART: \$\{\{ matrix\.part \}\}/);
  assert.match(job('e2e'), /PARTS: \$\{\{ strategy\.job-total \}\}/);
});

test('only what passed every job is published', () => {
  const jobs = [...workflow.matchAll(/^ {2}([a-z0-9]+):$/gm)].map(([, name]) => name)
    .filter((name) => name !== 'deploy' && job(name).includes('runs-on:'));
  assert.ok(jobs.includes('checks') && jobs.includes('e2e'));
  const needs = job('deploy').match(/needs: \[([^\]]*)\]/)[1].split(', ');
  assert.deepEqual([...needs].sort(), [...jobs].sort());
  for (const name of jobs) assert.ok(job('deploy').includes(`needs.${name}.result == 'success'`), name);
});
