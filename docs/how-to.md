# How to

## Where things are

| Part | Files | Tests, and what to look at |
| --- | --- | --- |
| Pip: figure, poses, moods, moves, steps | `src/fox/` | `tests/fox/`; look at him in the gallery |
| His skin as numbers | `tools/pip-fox/`, then `npm run pip` (writes `src/fox/data.js` and the types) | `tests/fox/fox.test.js` fails when `data.js` is older than the shapes |
| Shapes, toon light, ink line | `src/look/` | `tests/look/` |
| The package a game gets | `package.json`, `types/` (`npm run types`) | `tests/tooling/package.test.js` |
| The gallery page | `gallery/`; `npm run dev`, `npm run pages` | 375x667 and 1024x768 |
| In the games | `tools/compare/`, `tools/try.mjs`, `tools/roll-out.mjs`, `tools/games.json` | run them |

## Commands
- `npm run verify`: lint, types, dead code, tests, the gallery build, the iOS 15 floor, licences.
- `npm run hooks`: turns on the pre-commit checks. It is not called `prepare`, on purpose: see below.
- `npm run compare -- <old checkout> <new checkout> <game>`: builds both with the same probe page and compares the pictures to the last pixel. Both checkouts need `npm ci` first. What is drawn is in `tools/compare/probes.js`; a package that moves something else adds its pictures there.
- `npm run try -- all`: the engine as it is here, in every game of `tools/games.json` that takes it: a fresh clone, the game's `verify` and its pictures before and after. For a game on a branch of its own: `npm run try -- ../checkout:pips-fireflies` (what is committed there).

## A new version
A game pins the engine by its commit, so a version needs nothing done by hand. A tag is only a convenience for people; sessions that may not push tags leave it out.

1. In the pull request: raise `version` in `package.json` when `src/` or the types change (`v0.x.0` when a game has to do something or a look changes, `v0.x.y` when not), add it to `CHANGELOG.md`, run `npm install` so the lock file says the same.
2. Merge when green. The version's commit is the one on `main` after the merge. Write it beside the version in `CHANGELOG.md`, with the next change.
3. `npm run roll-out`: a branch per game that takes the engine, pinned to the newest commit on `main`, checked. Name a commit to roll out another one. Add `--push` to push the branches, then open one pull request per game. A game that must wait stays on its commit. A game with `"pullRequests": false` in `tools/games.json` is pushed straight to the `branch` named there.

## A game takes the engine
1. `package.json`, in `dependencies`: `"pips-engine": "github:taurgis/pips-engine#<full commit>"`, the commit of a version in `CHANGELOG.md`. Vite builds it into the game.
2. `.npmrc`: `allow-git=root` (npm 12 refuses packages from GitHub without it; npm 10 does not mind).
3. `public/THIRD_PARTY_NOTICES.txt`: a section for `pips-engine` with the text of its `LICENSE`, or `lint:licenses` fails.
4. The game's import rules: `pips-engine/` is allowed where `three` is.
5. `plainMaterial` and the toon light exist once. A game that keeps a `materials.js` of its own takes them from `pips-engine/look/materials.js` and re-exports them; it never makes them again. For a floor that is not at 0 it makes its own line with `inkMaterial(thickness, { foot, floor })`.
6. What Pip wears besides goes in as `extras`: `createPip({ extras })`, with `{ bones, parts, move }` (`src/fox/shape.js`). `pipSteps(preset, extras)` makes the same shapes ahead.
7. What moved leaves the game: the copies, their tests (`fox.test.js`, `steps.test.js`), `tools/pip-fox` and `npm run pip`. A test that needs the inside of the fox imports it from `pips-engine/fox/`. The game's documents say where Pip is now.
8. `npm run compare -- <main> <branch> <game>`: not one pixel differs.

## Traps
- **The engine has no script named `prepare`, `build`, `install`, `preinstall`, `postinstall` or `prepack`.** With one of these npm installs the engine's tools and runs it inside every game. A test guards it.
- `three` is a peer dependency at the games' exact version. A second copy breaks `instanceof` and doubles the download.
- `types/` is kept in git, because nothing is built when a game installs the engine. TypeScript reads no exports through `export *` from plain JavaScript in `node_modules` without it.
- `sideEffects` names the CSS files, or a game's build drops them.

More traps of the move are in [`plan.md`](plan.md) section 6.
