# Working on Pip's engine

The code that the Pip games share. Read this, then [`docs/how-to.md`](docs/how-to.md), then [`docs/plan.md`](docs/plan.md): what moves in, in which order, and the traps. For a package of the plan, also read the reports in `docs/progress/` that it builds on, and for figures, lines or motion [`docs/accessibility.md`](docs/accessibility.md). The page for parents in the grown-ups corner has a plan of its own, [`docs/parents.md`](docs/parents.md). You do not need any other conversation.

## Set up and commands
Node 22. Plain JavaScript with JSDoc types, ES2021, for Safari/iOS 15.

| Command | What it does |
| --- | --- |
| `npm ci` | install; `npm run hooks` turns on the pre-commit checks |
| `npm run dev` | the gallery page |
| `npm run verify` | lint, types, dead code, tests, gallery build, iOS 15 floor, licences |
| `npm test` | the tests alone; `node --test tests/<folder>/<file>.test.js` for one file |
| `npm run draw` | draws the engine in a real browser |
| `npm run types` | writes `types/` anew after a change in `src/` |

## Skills
- `changing-pips-engine`: the order of work for a change here, the proofs and the roll-out.
- `using-pips-engine`: how a game takes the engine. The games install this one.

Their source is `skills/`. `.agents/skills/` and `.claude/skills/` are installed from it with `npx forward-nexus`: do not edit them.

## Rules of the engine
1. **The engine never names a game.** What differs is an argument (`extras`, `floor`, `chin`, `side`, a palette, a save key), never `if (game === ...)`.
2. Something moves in when two games use it, not before. A game may always keep its own.
3. **Moving in changes no pixel.** Compare before and after (`npm run compare`, `npm run try`). A change of look is a version of its own, shown to the owner first, with "looks" on top in `CHANGELOG.md`.
4. No `localStorage` outside a store, no DOM in what has none now, no `Math.random()` in `fox/`, `look/`, `creatures/` and `world/`.
5. Colour is never the only signal, and everything that moves has a calm version.

## The hard rules of the games hold here too
- No ads, tracking, accounts, or requests to other servers.
- Runs on Safari/iOS 15 and an iPad Air 2.
- Files under 400 lines.
- Each feature keeps its own CSS file and its own messages file.

## This repository is public
- No names or addresses of people, no links to conversations, projects or private files, in code, documents, commits or comments. The only names are the author in `LICENSE` and the attribution lines of a commit.
- **A commit message ends with its `Co-Authored-By:` line and nothing after it.** No `Claude-Session:` line, also when your tools propose one. Look at `git log -1` before you push.
- No recordings, downloaded models or pictures of others.

## Changing the engine
1. `git fetch origin main`, then start a branch from `origin/main`.
2. Name the files in `git add`; do not use `git add -A`.
3. `npm run verify`, after rebasing on the newest `origin/main`. When `src/` or `gallery/` changed, `npm run draw` too: nothing in `verify` draws. GitHub runs it in Chromium and WebKit on every pull request.
4. `npm run try -- all` when `src/` changed: every game that takes the engine, with its own checks and its pictures.
5. Push the branch and open a pull request to `main`. Merge only when the checks are green.
6. A new version is a commit on `main` with its own number: `docs/how-to.md` says how.

Never force-push `main`, and never rewrite a commit that is on it: games pin commits. Nothing waits for a tag.

## Before you call a change done
- `npm run verify` is green. Never skip, weaken or delete a test to get there.
- `npm run draw` is green. `-- --update` only for a change of look that is meant, never to get past a figure that broke.
- For anything visible, look at the gallery (`npm run dev`) at 375x667 and 1024x768. Show pictures in your conversation, not in the repository.
- State what you did not check. A phone-sized browser is not a phone, and draw calls are not frames per second.
- Update the document your change makes wrong, in the same pull request.

## The report of a package: `docs/progress/XX.md`
It holds, in this order: `Status: done` or what is missing, how you checked each thing the plan asks, what you did not check, and what would also suit the games.
