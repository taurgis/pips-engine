/**
 * A new version of the engine in every game that takes it: a branch per game,
 * checked, committed, and pushed only with `--push`. The pull requests are
 * opened by whoever runs this; a game that must wait stays on its version. A
 * game with `pullRequests: false` (games.json) is pushed straight to its branch.
 *
 * A game pins the engine by its commit (docs/how-to.md). Without a commit this
 * takes the newest one on main.
 *
 * Run: npm run roll-out -- [commit] [--push] [game ...]
 */
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addressOf, branchOf, clone, GAMES, root, run, usesEngine } from './games.mjs';

const args = process.argv.slice(2);
const asked = args.find((arg) => /^[0-9a-f]{7,40}$/.test(arg));
const push = args.includes('--push');
const named = args.filter((arg) => GAMES[arg]);
if (args.some((arg) => arg !== asked && arg !== '--push' && !GAMES[arg])) {
  console.error('usage: npm run roll-out -- [commit] [--push] [game ...]');
  process.exit(2);
}

const git = (...what) => execFileSync('git', what, { cwd: root, encoding: 'utf8' }).trim();
git('fetch', '--quiet', 'origin', 'main');
const commit = git('rev-parse', `${asked ?? 'origin/main'}^{commit}`);
try {
  git('merge-base', '--is-ancestor', commit, 'origin/main');
} catch {
  console.error(`${commit} is not on main: merge it first.`);
  process.exit(1);
}
const version = `v${JSON.parse(git('show', `${commit}:package.json`)).version}`;

const work = mkdtempSync(join(tmpdir(), 'pips-roll-out-'));
const branch = `engine-${version}`;
const results = [];
// A game with `onlyNamed` (games.json) takes a new version only when somebody asks for it by name.
for (const game of named.length ? named : Object.keys(GAMES).filter((name) => !GAMES[name].onlyNamed)) {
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
      .replace(/("pips-engine":\s*")[^"]*"/, `$1github:taurgis/pips-engine#${commit}"`));
    // A game that calls the shared workflow takes that of the same commit.
    const workflow = '.github/workflows/deploy.yml';
    const calls = /(uses: taurgis\/pips-engine\/\.github\/workflows\/game\.yml@)[0-9a-f]{40}/;
    const shared = existsSync(join(dir, workflow)) && calls.test(readFileSync(join(dir, workflow), 'utf8'));
    if (shared) writeFileSync(join(dir, workflow), readFileSync(join(dir, workflow), 'utf8').replace(calls, `$1${commit}`));
    run('npm', ['install', '--silent'], dir);
    // A game that bakes Pip makes his pictures anew: its checks refuse old ones.
    const { bake } = GAMES[game];
    if (bake) run('npm', ['run', 'bake', '--', ...bake], dir);
    run('npm', ['run', 'verify'], dir);
    run('git', ['add', 'package.json', 'package-lock.json', ...(shared ? [workflow] : []), ...(bake ? ['art/baked'] : [])], dir);
    run('git', ['commit', '--quiet', '-m', `engine: ${version} (${commit.slice(0, 7)})`], dir);
    const direct = GAMES[game].pullRequests === false;
    if (push) run('git', ['push', '--quiet', 'origin', direct ? `HEAD:${branchOf(game)}` : branch], dir);
    const pushed = direct ? `pushed to ${branchOf(game)}` : `pushed: ${addressOf(game)}/compare/${branch}`;
    results.push([game, push ? pushed : `checked, in ${dir}`]);
  } catch (error) {
    results.push([game, `FAILED in ${dir}: ${error.message.split('\n')[0]}`, true]);
  }
}
console.log(`\nRoll-out of ${version}, commit ${commit}:`);
for (const [game, said] of results) console.log(`  ${game}: ${said}`);
process.exit(results.some(([, , failed]) => failed) ? 1 : 0);
