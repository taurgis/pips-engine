/**
 * A new version of the engine in every game that takes it: a branch per game,
 * checked, committed, and pushed only with `--push`. The pull requests are
 * opened by whoever runs this; a game that must wait stays on its version. A
 * game with `pullRequests: false` (games.json) is pushed straight to its branch.
 *
 * Run: npm run roll-out -- v0.x.y [--push] [game ...]
 */
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addressOf, branchOf, clone, GAMES, run, usesEngine } from './games.mjs';

const ENGINE = 'https://github.com/taurgis/pips-engine';
const args = process.argv.slice(2);
const version = args.find((arg) => /^v\d+\.\d+\.\d+$/.test(arg));
const push = args.includes('--push');
const named = args.filter((arg) => GAMES[arg]);
if (!version) {
  console.error('usage: npm run roll-out -- v0.x.y [--push] [game ...]');
  process.exit(2);
}
if (!execFileSync('git', ['ls-remote', '--tags', ENGINE, version], { encoding: 'utf8' }).trim()) {
  console.error(`${version} is not a tag of ${ENGINE}: tag and push it first.`);
  process.exit(1);
}

const work = mkdtempSync(join(tmpdir(), 'pips-roll-out-'));
const branch = `engine-${version}`;
const results = [];
for (const game of named.length ? named : Object.keys(GAMES)) {
  const dir = join(work, game);
  try {
    clone(game, dir);
    if (!usesEngine(dir)) {
      results.push([game, 'does not take the engine yet']);
      continue;
    }
    run('git', ['checkout', '--quiet', '-b', branch], dir);
    const manifest = join(dir, 'package.json');
    writeFileSync(manifest, readFileSync(manifest, 'utf8')
      .replace(/("pips-engine":\s*")[^"]*"/, `$1github:taurgis/pips-engine#${version}"`));
    run('npm', ['install', '--silent'], dir);
    run('npm', ['run', 'verify'], dir);
    run('git', ['add', 'package.json', 'package-lock.json'], dir);
    run('git', ['commit', '--quiet', '-m', `engine: ${version}`], dir);
    const direct = GAMES[game].pullRequests === false;
    if (push) run('git', ['push', '--quiet', 'origin', direct ? `HEAD:${branchOf(game)}` : branch], dir);
    const pushed = direct ? `pushed to ${branchOf(game)}` : `pushed: ${addressOf(game)}/compare/${branch}`;
    results.push([game, push ? pushed : `checked, in ${dir}`]);
  } catch (error) {
    results.push([game, `FAILED in ${dir}: ${error.message.split('\n')[0]}`, true]);
  }
}
console.log(`\nRoll-out of ${version}:`);
for (const [game, said] of results) console.log(`  ${game}: ${said}`);
process.exit(results.some(([, , failed]) => failed) ? 1 : 0);
