/**
 * The games the engine serves (games.json), and what `try` and `roll-out` share.
 * A game may say its `branch` (main) and `pullRequests` (true); `pip` and
 * `materials` are where `compare` finds them, and a game without has no pictures.
 * `bake` names the models that a game makes pictures of from the engine (art/baked).
 * `board` is how it is played for pictures (compare/boards.mjs): the key of its
 * save, and three levels with different places.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
export const GAMES = JSON.parse(readFileSync(join(root, 'tools', 'games.json'), 'utf8'));
export const addressOf = (game) => `https://github.com/taurgis/${game}`;
export const branchOf = (game) => GAMES[game].branch ?? 'main';

/**
 * The environment as this started. A build of Vite in this process, for the
 * pictures of a game, leaves NODE_ENV=production behind, and with that the next
 * game's `npm ci` would leave out what its checks need.
 */
const ENV = { ...process.env };

/** Runs a command, showing what it says; throws when it fails. */
export const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit', env: ENV });

/** A fresh clone of the newest branch of a game (or of a checkout on disk) into `dir`. */
export function clone(source, dir) {
  run('git', ['clone', '--quiet', ...(GAMES[source] ? ['--depth', '1', '--branch', branchOf(source), addressOf(source)] : [resolve(source)]), dir]);
}

/** Whether the checkout in `dir` takes the engine. */
export function usesEngine(dir) {
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  return Boolean(manifest.dependencies?.['pips-engine'] ?? manifest.devDependencies?.['pips-engine']);
}
