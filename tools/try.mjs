/**
 * The engine as it stands here, in a game: its own checks, and the pictures
 * before and after. Nothing is changed in the game or on GitHub.
 *
 * Run: npm run try -- all | <game> ... | <checkout on disk>:<game> ...
 * `all` is every game of tools/games.json that takes the engine already. A
 * checkout on disk is taken as committed, for a game on a branch of its own.
 */
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compare } from './compare/run.mjs';
import { clone, GAMES, root, run, usesEngine } from './games.mjs';

const asked = process.argv.slice(2);
if (!asked.length) {
  console.error('usage: npm run try -- all | <game> ... | <checkout>:<game> ...');
  process.exit(2);
}
const work = mkdtempSync(join(tmpdir(), 'pips-try-'));
run('npm', ['pack', '--silent', '--pack-destination', work], root);
const tarball = join(work, readdirSync(work).find((name) => name.endsWith('.tgz')));

const results = [];
for (const item of asked.includes('all') ? Object.keys(GAMES) : asked) {
  const colon = item.lastIndexOf(':');
  const [source, game] = colon > 0 ? [item.slice(0, colon), item.slice(colon + 1)] : [item, item];
  if (!GAMES[game]) {
    results.push([item, 'unknown game: add it to tools/games.json']);
    continue;
  }
  const before = join(work, `${game}-before`);
  const after = join(work, `${game}-after`);
  try {
    clone(source, before);
    if (!usesEngine(before)) {
      results.push([item, 'does not take the engine yet: not tried']);
      continue;
    }
    run('npm', ['ci', '--silent'], before);
    cpSync(before, after, { recursive: true, verbatimSymlinks: true });
    run('npm', ['install', '--no-save', '--silent', tarball], after);
    run('npm', ['run', 'verify'], after);
    if (GAMES[game].pip) {
      const { differ, total, up } = await compare(before, after, game, join(work, `${game}-pictures`));
      const more = up.map((line) => `\n    up by more than a tenth: ${line}`).join('');
      results.push([item, `checks green, ${differ.length} of ${total} pictures differ${more}`, differ.length > 0]);
    } else {
      results.push([item, 'checks green, no pictures: the game has none in tools/games.json']);
    }
  } catch (error) {
    results.push([item, `FAILED: ${error.message.split('\n')[0]}`, true]);
  }
}

console.log('\nThe engine as it is here:');
for (const [item, said] of results) console.log(`  ${item}: ${said}`);
const bad = results.some(([, , failed]) => failed);
// What failed, and every picture that differs, stays for a look.
if (bad) console.log(`Left in ${work}`);
else rmSync(work, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
