# How to

## Where things are

| Part | Files | Tests, and what to look at |
| --- | --- | --- |
| Pip: figure, poses, moods, moves, steps | `src/fox/` | `tests/fox/`; look at him in the gallery |
| His skin as numbers | `tools/pip-fox/`, then `npm run pip` (writes `src/fox/data.js` and the types) | `tests/fox/fox.test.js` fails when `data.js` is older than the shapes |
| Animals of one mesh: the rig, movement, legs, shapes | `src/creatures/` | `tests/creatures/`; the creature cell of `npm run draw`, the guests in `compare` |
| Whole animals to pick from, and what they wear | `src/creatures/animals.js`, `animals/`, `extras/` | `tests/creatures/animals.test.js`; the hedgehog cells of `npm run draw`; the gallery |
| The land far off and its things, and what a kit of places is made with | `src/world/` | `tests/world/`; the far-land cell of `npm run draw`; `compare` in a game |
| What lives in a background: butterflies, birds, dragonflies, an owl, a snail, leaves, buds, light on water, reeds, balloons, small fish, a turtle, a jellyfish, a whale | `src/world/life/` | `tests/world/life.test.js` |
| Shapes, toon light, ink line | `src/look/` | `tests/look/`, `tests/draw/` |
| Renderer, lights, tone, quality, warm-up, shader watch | `src/look/` | `tests/look/`; `compare` in a game |
| A richer light (coloured shade, a darker foot, a rim of the sky), motes in the air, the soft shade under a thing and shafts of light; each off until a game asks | `src/look/rich-light.js`, `rich-glsl.js`, `motes.js`, `contact.js`, `shafts.js` | `tests/look/rich-light.test.js`, `motes.test.js`, `contact.test.js`, `shafts.test.js`, `tests/draw/` |
| What a place asks so that its board stands out: the line, the mist, the light from below | `src/look/place.js`, `materials.js` | `tests/look/place.test.js`, `tests/draw/`; `clarity` in a game |
| Buttons over a board, for switches, screen readers and Tab | `src/ui/board-buttons/` | `tests/ui/`; the gallery, with Tab and Enter |
| The map as a walk through the places: the way, the stops, the levels behind them, and its pictures | `src/ui/walk/`, `tools/map/` | `tests/ui/walk/`, `tests/tooling/map.test.js`; `npm run compare:screens -- ... map` in a game |
| How a game answers: the party at a win, hurry, the ring and tick, the wave between levels | `src/feel/` | `tests/feel/`; in a game |
| Sound: music, effects, Pip's voice, reading aloud | `src/audio/` (`sound.js` is the way in) | `tests/audio/`; `npm run compare:sound` |
| Screens and words: dialogs, the sum, the settings, the cards, languages | `src/ui/`, `src/i18n/` | `tests/ui/`, `tests/i18n/`; `npm run compare:screens` and `compare:cards` in a game |
| The whole screen in a browser tab, its button and its switch | `src/platform/fullscreen.js`, `src/ui/base/fullscreen.js` | `tests/platform/fullscreen.test.js`, `tests/ui/base/fullscreen.test.js`; in a game, and on a real Android device |
| What a game asks of the browser: back, install, updates, crash reports, play limits, zoom; what differs in an app | `src/platform/` | `tests/platform/` |
| The save: the key and its backup, export, restore, and the fields that every game has | `src/platform/store.js`, `save-fields.js` | `tests/platform/store.test.js`, `saves.test.js` (real saves in `tests/platform/saves/`); `docs/reference/store/compare.mjs` against a game |
| The save as it is now, two tabs, a level solved, and the screens around a level | `src/app/state.js`, `merge.js`, `levels.js`, `around.js`, `menus.js`; `src/shared/journey.js` | `tests/app/`, `tests/shared/`; `docs/reference/state/compare.mjs` against a game |
| What a game's `main.js` wires up: the frame loop, play time, a lost context, the button sound, the saved choices | `src/app/` | `tests/app/`; the game's browser tests |
| The test that draws | `tests/draw/` | `npm run draw`; see below |
| The checks of a game: licences, the iOS 15 floor, lint rules, type check, the privacy page | `tools/check/` | `tests/tooling/checks.test.js`; `npm run verify` in a game |
| The quick check before a commit: which tests belong to a change | `tools/check/quick.mjs`, `testing/part.mjs` | `tests/tooling/quick.test.js`; `npm run quick` in a game |
| The test kit of a game: helpers, fakes, rules and browser tests | `testing/` | `tests/testing/`, `tests/browser/`; `npm run verify` and `npm run e2e` in a game |
| A game's page and build: the script for old browsers, the manifest, the icons and pictures, how loud it sounds | `tools/page/`, `tools/brand/`, `tools/sound/` | `tests/testing/page.test.js`; compare `dist/` and the pictures in a game |
| The workflow that the games run on GitHub | `.github/workflows/game.yml` | a pull request of a game |
| The package a game gets | `package.json`, `types/` (`npm run types`) | `tests/tooling/package.test.js` |
| The skills for agents, one for working here and one that the games install | `skills/`; `npx forward-nexus@3 update -y` writes `.agents/skills/` and `.claude/skills/` | `tests/tooling/skills.test.js` |
| The gallery page | `gallery/`; `npm run dev`, `npm run pages` | 375x667 and 1024x768 |
| The test page for real devices | `gallery/device/`, published at `/device/` | `tests/device/`; run it once in a browser |
| In the games | `tools/compare/`, `tools/clarity/`, `tools/try.mjs`, `tools/roll-out.mjs`, `tools/games.json` | run them |

## Commands
- `npm run verify`: lint, types, dead code, tests, the gallery build, the iOS 15 floor, licences.
- `npm run draw`: draws the engine in a real browser (below). Not part of `verify`.
- `npm run hooks`: turns on the pre-commit checks. It is not called `prepare`, on purpose: see below.
- `npm run compare -- <old checkout> <new checkout> <game> [folder]`: Pip and the game's levels, before and after, to the last pixel (below). Both checkouts need `npm ci` first.
- `npm run compare:sound -- <old checkout> <new checkout>`: what a child hears, before and after (below).
- `npm run compare:cards -- <old checkout> <new checkout> [folder]`: the screen of a level with every card on it, before and after, without a board.
- `npm run compare:screens -- <old checkout> <new checkout> <game> [folder]`: the game's screens, before and after, in eight languages at 375x667 and 1024x768. A park has `screens` with `park`, its save key and `hide` in `tools/games.json`; its saves are made in `tools/compare/park-save.mjs`.
- `npm run clarity -- <old checkout> <new checkout> <game> [folder]`: whether a game's boards still stand out as well as before (below).
- `npm run try -- all`: the engine as it is here, in every game of `tools/games.json` that takes it: a fresh clone, the game's `verify` and its pictures before and after. For a game on a branch of its own: `npm run try -- ../checkout:pips-fireflies` (what is committed there).

## The test that draws
Types, lint and sums never draw: a shader that does not compile passes them all, and the figure is simply not there.
`npm run draw` draws, in software, so no graphics card is needed. GitHub runs it in Chromium and WebKit on every pull request (`.github/workflows/ci.yml`, job `draw`); on your own machine it takes Chromium unless you name more.

- **The sheet** (`tests/draw/specimens.js`): one of each material (plain, instanced, tinted, boned, tin, brass, each with its ink line) and Pip, at three qualities, with and without a shadow. Something new in `src/` that draws gets its cells here.
- **Red** when a shader is refused, a cell is empty, or a cell no longer looks like `tests/draw/expected.json`: less or more of it, its ink line, its shadow, how it is lit, or its colours place by place. The gallery page and the device page have to open without an error too.
- **The test tests itself** each run: it breaks a shader and five figures on purpose, and fails if it does not notice.
- **A change of look that is meant:** `npm run draw -- --update` writes `expected.json` anew. Look at what changed first: it is a few numbers for each cell, not a picture.
- It is not a pixel comparison. A change of a few pixels passes; `compare` finds those.

## Pictures of a game, before and after
`compare` builds both checkouts and takes, from each:
- 120 pictures of Pip (`tools/compare/probes.js`), and for a Pip that knows the water 510 more: under it, and with the water on its way;
- every guest of a game that has them (`guests` in `tools/games.json`), at three qualities: in its day, going over into its act and back, in calm motion and as it arrives;
- the start screen and three levels with different places, at Balanced and on Battery saver, as the level stands and in the middle of its first move (`boards.mjs`, `moves.mjs`; which levels: `tools/games.json`). The browser's clock is a stand-in, so two runs of the same checkout give the same pixels.

It names every picture that differs, and every count that went up by more than a tenth: draw calls and triangles of a picture, programs of a level, programs built while playing, and kilobytes a picture throws away (this one wobbles by a tenth by itself). With a folder, the differing pictures and `counts.md` are kept there. Say in the pull request what went up.
It takes about four minutes a game. A package that moves something no picture shows adds its picture there.

## Whether a board stands out
`clarity` plays one level of each place (`clarity` in `tools/games.json`) on a 1024x768 tablet, at Balanced and on Battery saver, in both checkouts, and gives for each:
- **edge at 3:1**: how much of the edge of the figures and Pip reaches 3:1 against what lies behind it, by their colour or their line;
- **stands out on a figure**: of the twentieth of the picture that differs most from what is round it, how much lies on a figure, in colour and in grey.

A figure is what wears the actor line, with what hangs beside that line in one group, so a game says nothing extra. It is red when a sum drops by more than 5 points anywhere. With a folder it keeps the pictures and the table. It is a sum, not a child: look at the pictures too. Run it when a change touches how a board looks.

## The sound of a game, before and after
`compare:sound` builds both checkouts and plays each one's own `createAudio()` into an offline context in Chromium, on a made-up clock: every theme for ten seconds (one without a written tune for a minute, and again around a mute), every sound with its kinds, two calls close together, sounds cut short, Pip's lines, a line being read, muting, hiding and the sliders (`tools/compare/sound-probe.js`), about four minutes of sound.
A game with more to hear (a park round you, a ride) says it in its own `tools/compare-sound.js`: `export function more({ audio, then, speechBus })`, where `then(seconds, run)` does something that long after what came before. The one of the new checkout is played to both.
It renders the old one twice and the new one once, and compares sample by sample. Two renders of the same code differ by some millionths, so up to 0.00002 counts as the same; a button that is 2% louder is 200 times that. The page holds on to every node it makes: Chromium otherwise clears finished ones away at a moment of its own, and the tail of a filter then differs. A long script can still get a second in one of two ways now and then. Then each side is rendered up to five times, and a second is the same when a render of the new one gives it as a render of the old one does; the limit itself stays.
It takes about two minutes. It does not look at `createReader`, which makes no sound of its own, and it says nothing about how a device plays it.

## Measuring on a real device
Open `https://taurgis.github.io/pips-engine/device/` on the device (once Pages is on; before that `npm run dev` and `/device/` on the same network). Two buttons, two measurements of about a minute each, then a text to send back. The page is in Dutch, sends nothing and keeps nothing.

The floor, Pip, twelve toys and a pond are not a level of a game. So compare the lines of one result with each other, and the same line between devices; do not read them as the speed of a game.

| Line | What it says |
| --- | --- |
| `scherm`, `tekent`, `Hz` | screen in CSS pixels and its pixel ratio; pixels the games draw at; pictures per second the screen asks for (30 means Low Power Mode or the like: measure again without) |
| `schaduwfilter` | `nee`: shadow maps are not smoothed (Safari 15.0 to 15.3), so look at IM3 on such a device |
| `parallel` | `ja`: a shader can be built beside the page (`KHR_parallel_shader_compile`), which IM2 counts on |
| `eerste beeld`, `shader` | milliseconds for the first picture, and for one more toon shader that no cache has |
| `in het echt` | milliseconds from one picture to the next, drawn as a game does. 17 is the pace of a 60 Hz screen |
| `per beeld` | what one picture costs: drawn several times in one go, with a pixel read back after each. This adds a little to every line, which `leeg` shows |
| `+12%`, `-8%` | against `druk (basis)`; `water met spiegel` against `water` |
| `verschil ronde 2 tegen ronde 1` | how much slower `druk` was the second time. Above about 10% the device warmed up or was busy: trust small differences less |

Each line is the middle value and the value only the slowest 5% are above. What is measured stands in `gallery/device/setups.js`: IM3 (`schaduw`), IM4 (`scherpte`, `zuinig`, `mooi`), IM8 (`spiegel`) and `mediump`.

**The second measurement** (`gallery/device/second.js`) says where there is room for something nicer. Its picture is the same `druk (basis)`, and each line changes one thing:

| Line | What it says |
| --- | --- |
| `rekenwerk` | milliseconds our own code and Three.js need for one picture, without the graphics chip. A result without the line `daarna weer 1x` also counted it behind a queue, where it waits for the chip: too high |
| `scherpte wisselen` | how much longer the first picture takes after another sharpness (IM4) |
| `1x 17 · 2x 17 · 3x 33` | so many pictures drawn in one go, without waiting for each, and the time until the next picture of the screen. This is how a game draws, so it says more about 60 a second than `per beeld`, which waits every time. The mean. A result without `daarna weer 1x` gave the middle value, which says little once there is a queue |
| `daarna weer 1x` | one picture for each picture of the screen once more. Much less than the first `1x`: the chip had to wake up first |
| `leeg, geen schaduw` | the bare cost of measuring: take it off every other line |
| `schaduw bewaard` | the shadow map is not drawn again |
| `4x driehoeken` | the same toys from four times as many triangles: 39,000 becomes 157,000, ink line and shadow included |
| `10x losse stukken` | the same toys in ten pieces each: about 360 draw calls instead of 36 |
| `8x Pip` | seven more Pips that wave, with their bones, ink line and shadow |
| `Pip groot, effen gezicht` | Pip so close that his head fills much of the picture, without his painted face |
| `Pip groot, geverfd gezicht` | the same picture with his painted face: **compare it with the line above** |
| `grond met papier`, `waas over alles` | one texture on the ground; one see-through layer over the whole screen |
| `grond schaduw 4 vast` | IM3 on the ground only |
| `grond bewaard` | the ground from two pictures of itself instead of worked out anew. Reads the shadow as the line above, so **compare it with that one** |

## A new version
A game pins the engine by its commit, so a version needs nothing done by hand. A tag is only a convenience for people; sessions that may not push tags leave it out.

1. In the pull request: raise `version` in `package.json` when `src/` or the types change (`v0.x.0` when a game has to do something or a look changes, `v0.x.y` when not), add it to `CHANGELOG.md`, run `npm install` so the lock file says the same.
2. Merge when green. The version's commit is the one on `main` after the merge. Write it beside the version in `CHANGELOG.md`, with the next change.
3. `npm run roll-out`: a branch per game that takes the engine, pinned to the newest commit on `main`, checked. A game that calls the shared workflow gets that of the same commit. Name a commit to roll out another one. Add `--push` to push the branches, then open one pull request per game. A game that must wait stays on its commit. A game with `"pullRequests": false` in `tools/games.json` is pushed straight to the `branch` named there. A game with `"onlyNamed": true` there takes a version only when it is named (`npm run roll-out -- <commit> <game>`). Sunfair, Pocket Forts and Post are such games: name all eight for a version that is to reach every game. A game with `"bake"` there (Sunfair, which draws Pip as baked pictures) has those pictures made anew and committed along: look at them before `--push`, as a change of Pip changes its look.

## A game takes the engine
1. `package.json`, in `dependencies`: `"pips-engine": "github:taurgis/pips-engine#<full commit>"`, the commit of a version in `CHANGELOG.md`. Vite builds it into the game.
2. `.npmrc`: `allow-git=root` (npm 12 refuses packages from GitHub without it; npm 10 does not mind).
3. `public/THIRD_PARTY_NOTICES.txt`: a section for `pips-engine` with the text of its `LICENSE`, or `lint:licenses` fails.
4. The game's import rules: `pips-engine/` is allowed where `three` is.
5. `plainMaterial` and the toon light exist once. A game that keeps a `materials.js` of its own takes them from `pips-engine/look/materials.js` and re-exports them; it never makes them again. For a floor that is not at 0 it makes its own line with `inkMaterial(thickness, { foot, floor })`.
6. What Pip wears besides goes in as `extras`: `createPip({ extras })`, with `{ bones, parts, move }` (`src/fox/shape.js`). `pipSteps(preset, extras)` makes the same shapes ahead. A game in which he swims gives `swim: SWIM` of `fox/swim.js`, and says with `setWet` how far under he is; what he wears round his head is the game's own, and `setGuard` keeps his paws out of it. A game in which he goes through tunnels and up ladders gives `travel: TRAVEL` of `fox/travel-moves.js`, scales his group to `TRAVEL_SIZE` (`fox/travel.js`) and says each picture where he is with `act(how, k, pose)`; his balls for a gap test are the game's own, made from the same sheets (`travelSheet`). What he does there besides, such as reaching into something, the game draws itself with `fox/poses.js` and `fox/sheet.js`: `travel: travelWith({ reach: (k, more) => sheet })`, then `act('reach', k, { ...pose, more })`.
7. What moved leaves the game: the copies, their tests (`fox.test.js`, `steps.test.js`), `tools/pip-fox` and `npm run pip`. A test that needs the inside of the fox imports it from `pips-engine/fox/`. The game's documents say where Pip is now.
8. Pip's face is painted by a second material: `skin.material` is a list of two. A game that swaps, clones or counts it has to know. A tool that reads his geometry and not his materials gets no brows, mouth or blush: `faceVertex` and `paintFace` of `fox/face-flat.js` paint them without a shader. `poke(on)` answers a finger on him (call what the tap does at once, as before), and `hush(true)` while the child holds a piece.
9. The flat Pip on a button: `pipFace({ className, extras })` from `pips-engine/ui/pip-face/pip-face.js`; a script that bakes an icon or writes a `<symbol>` takes `pipFaceMarkup(extras)` and `PIP_BOX`. What only one game draws on him goes in as `extras`. The game's own drawing and its test then go.
8. `npm run compare -- <main> <branch> <game>`: not one pixel differs.

## A game says how it is going
The first part of the grown-ups corner, for a parent: what was played in the last seven days, two things of the game itself, and a question to ask the child. The rules of the page are in [`parents.md`](parents.md): no score, no percentage, no time per level.

| Where in the game | What |
| --- | --- |
| `platform/store.js` | a field `playLog: cleanLog(raw.playLog)`, last in `sanitize()`, and `playLog: {}` in `fresh()`. `cleanLog` of `platform/play-log.js`. An old save needs no new version |
| `app/merge-saves.js` | `playLog: mergeLog` |
| Where the settings are made | `more: { progress: () => ... }` of `createAround`. Without it the corner is as it was, and the button to it says nothing new |
| The settings' style sheets | `pips-engine/ui/settings/progress.css` |
| A game of days (`counts: 'days'`) | `counts: 'days'` in the settings' `look` too |

`progress()` returns `tiles` and `ask`, every text in the language of now (`Progress` in `ui/settings/corner-progress.js`). A game of levels calls `journeyProgress({ places, clever, about, ask })` of `ui/settings/progress-journey.js` and gives only what is its own: the places, what was said at the clever moments, one line on what a child thinks about, and a question. Namespace `parents` holds the engine's words: a game registers its own under another name.

The page must be looked at, empty and full, at 320x568, 375x667, 667x375 and 1024x768, in the longest languages and from right to left. The game's privacy page names what is now kept.

## A game takes the checks
Steps 1 to 3 of "A game takes the engine", and then these files of the game become a few lines each, at the paths they had. The game hands in its own `acorn` and `typescript`, so their versions stay its own.

| The game's file | What it becomes |
| --- | --- |
| `tools/check-licenses.mjs` (and `tools/license/` goes) | `licenseCli({ root })` of `pips-engine/check/licenses.mjs`, with `root` as `new URL('..', import.meta.url)` |
| `tools/compat-lint.mjs` | `compatCli({ root, acorn })` of `pips-engine/check/compat.mjs` |
| `tools/typecheck.mjs` | `typecheckCli({ root, ts })` of `pips-engine/check/typecheck.mjs`; `contracts: [...]` for more than `contracts.js` |
| `tools/lint-rules/pip-rules.mjs` | `export { default } from 'pips-engine/check/lint-rules.mjs';`. A game with a rule of its own puts the shared rules and its own in one plugin |
| `tools/privacy/plugin.mjs` | `privacyPage` and `privacy` around `privacyPageIn(HERE, dsn)` and `privacyPlugin(HERE)` of `pips-engine/check/privacy.mjs`, with `HERE` as `new URL('./', import.meta.url)`. The HTML files stay |

`rules.pip/storage-only-in-store` of the game's `.oxlintrc.json` may give one kind of storage a file of its own: `["error", { "indexedDB": "src/platform/pictures.js" }]`.

Then: **the check is as strict as before.** Give each one something it must refuse (a `structuredClone` in `src/`, a `localStorage` in `app/`, a wrong type in a file that names the contracts, a licence that is not on the list), see it fail, and take it out again. The bytes of `dist/privacy.html`, with and without a Sentry address, are the same as before.

`.oxlintrc.json` itself stays in each game: a config that `extends` one in a package loses `env`, `ignorePatterns` and the set of plugins.

## A game takes the quick check
Steps 1 to 3 of "A game takes the engine". Its commit hook then runs lint, types, dead code and the tests that belong to the change, in place of all of them.

**First look that GitHub runs everything** on every pull request and push: the job `checks` of the shared workflow runs `npm run verify`. A game without that keeps its hook.

1. `tools/quick.mjs` calls `quickCli` of `pips-engine/check/quick.mjs`, and `package.json` gets `"quick": "node tools/quick.mjs"`:

```js
import { quickCli } from 'pips-engine/check/quick.mjs';

quickCli({ root: new URL('../', import.meta.url), long: [] });
```

| Argument | Without it | What a game gives |
| --- | --- | --- |
| `base` | `origin/main` | the branch that work starts from, such as `origin/develop` |
| `everything` | the contracts, `src/shared/`, the packages, `vite.config.js`, `tests/helpers/` | a change in one of these runs every test |
| `always` | `tests/tooling/` | the tests that run every time |
| `long` | none | test files that take long, each alone or as `[file, [starts of the paths it measures]]`, see below |

2. `.githooks/pre-commit` ends with `exec npm run --silent quick`.
3. **Long test files.** A file of more than about ten seconds goes in `long`. When neither the file, a helper beside it nor anything under the paths it names changed, it is **left out** here, unless it asks for a part: `casesOf(import.meta.url, LEVELS)` of `pips-engine/testing/part.mjs` gives every tenth case, and `{ skip: partOnly(import.meta.url) && 'runs in npm run verify and on GitHub' }` leaves one test out. Give the longest files a part, so that their subject is still tried. A part must hold every assertion: one that counts over all cases asks less of a part, or is skipped. Name few paths: a file that runs whole takes its time on every change under them, and GitHub tries all anyway.
4. Which tests a change runs: those in the folder of the same name (`src/render/scene/x.js` has `tests/render/scene/`), or in the nearest one above that has tests, and every test that imports the file.
5. **Proof:** an empty change of one file is through the hook in about a minute. A mistake put on purpose in `src/shared/` and one in a screen both stop the hook.

## A game takes the shared workflow
The game's `.github/workflows/deploy.yml` keeps its name and its `on:` (which branch, which paths, a run by hand), and its jobs become one call, pinned to a commit of the engine:

```yaml
permissions:
  contents: read

jobs:
  game:
    uses: taurgis/pips-engine/.github/workflows/game.yml@<full commit>
    permissions:
      contents: read
      deployments: read
      pages: write
      id-token: write
    with:
      sentry-dsn: ${{ vars.VITE_SENTRY_DSN }}
      e2e-parts: '[1, 2, 3, 4]'
      e2e: npm run build && node --import ./tests/helpers/register.mjs --test --test-shard=$PART/$PARTS tests/e2e/*.e2e.mjs
```

- The permissions of the call are the most that a job of the shared workflow can have; each job there takes only what it needs.
- A game that measures who passes through whom adds `clip`, `clip-parts` and `clip-minutes`.
- Everything that ran before runs after: compare the list of jobs of a pull request with one from before.
- What a game's workflow has that no other has stays in the game's own file.

## A game takes the test kit
Steps 1 to 3 of "A game takes the engine". `node --test` does not look in `node_modules`, so each file of the kit that has tests is a function, and the game calls it from a file of its own. `playwright` and `vite` are the game's.

| The game's file | What it becomes |
| --- | --- |
| `tests/helpers/register.mjs`, `vite-stubs.mjs`, `still.js`, `history.js` | gone; the `test` script of `package.json` names `pips-engine/testing/register.mjs` |
| `tests/helpers/files.mjs` | `export const { root, filesIn } = repository(new URL('../../', import.meta.url));` of `testing/files.mjs` |
| `tests/audio/fake-audio.js`, `tests/app/fake-browser.js`, `tests/ui/settings/fake-dom.js` | gone; the tests import them from `pips-engine/testing/` |
| `tests/ui/settings/harness.js`, `tests/ui/home/harness.js` | `settingsHarness(...)` of `testing/settings.js`, `homeHarness(...)` of `testing/home.js` |
| `tests/audio/` `song`, `instruments`, `turns`, `express`, `staying-alive` | `songRules`, `instrumentRules`, `turnRules`, `expressRules`, `stayingAliveRules` of `testing/sound-rules.js`, with the game's themes, `createAudio` and the names of its sounds |
| `tests/tooling/` `imports`, `modules`, `file-size`, `old-names`, `button-size` | `importRules`, `moduleRules`, `fileSizeRules`, `oldNameRules`, `buttonSizeRules` of `testing/code-rules.js`, with the game's table and exceptions |
| `tests/tooling/` `translation`, `unsupported`, `privacy-page` | `translationRules` and `unsupportedRules` of `testing/page-rules.js`, `privacyRules` of `testing/privacy-rules.js` |
| `tests/e2e/game.mjs`, `gate.mjs`, `fingers.mjs` | `serveGame`, `answerGate` and the fingers of `testing/browser/`; how a level is played stays |
| `tests/e2e/` `update`, `turn`, `refused`, `worker`, `programs`, `privacy` | `updateTests`, `turnTests`, `refusedTests`, `workerTests`, `programsTests`, `privacyTests` of `testing/browser/`; `turnTests` with `ownSize: false` for a canvas that is always the whole window |

A rule of the game's own stays a test of the game, beside the call. What the engine tests itself leaves the game: the settings and their sum, the parental gate, taps, Pip's voice and face, the cards, and `warm`, `geo`, `quality`, `play-time` and `sideways`. The game keeps one small test that the settings open with its own callbacks, and one that the cards have its own words.

Then: **no check is weaker.** Count the tests before and after and account for each one that is gone. Give a kit rule something it must refuse, and see it fail.

## A game takes the page and the pictures
| The game's file | What it becomes |
| --- | --- |
| `public/unsupported.js` | gone; `vite.config.js` has `unsupportedPlugin('Name', { words, warns, app })` of `pips-engine/page/plugin.mjs` |
| the manifest and `workbox` in `vite.config.js` | `manifest({ ... })` and `offline({ ... })` of `pips-engine/page/install.mjs`; the call of `VitePWA` stays |
| `tools/brand/make-images.mjs` | `makeImages({ root, iconSvg, LAUNCH, withDrawings, takeScreenshots })` of `pips-engine/brand/make-images.mjs` |
| `tools/brand/screenshots.mjs` | keeps its list of pictures; `withGame`, `picture`, `strip` and `writePicture` of `pips-engine/brand/pictures.mjs` take them |
| `tools/sound-levels.mjs` | the targets, and `soundLevels({ ... })` of `pips-engine/sound/levels.mjs`; what only this game measures goes in `more` (with `extra` for the page's side) |
| `tools/sounds.html` | the game's scenes, moments and colours, and `soundBoard({ ... })` of `pips-engine/sound/board.js` |

`words` are what a game says differently in the script for old browsers, `warns` the name in its console warning when that is not the game's own.

Then: **players notice nothing.** `dist/manifest.webmanifest`, `sw.js`, `unsupported.js`, `index.html` and `privacy.html` are the same before and after, byte for byte but for hashes in names, and `npm run images` gives the same pictures.

## A game looks at its screens
The screens that every game has: start, map, settings and a level, on a small phone and a tablet (AX8, [`accessibility.md`](accessibility.md)). Buttons are found by their `data-key` (`map`, `settings`, `play`).

1. `tools/screens.mjs` calls `screensCli({ root, playwright, vite, axe })` of `pips-engine/check/screens.mjs`, with its own `playwright` and `vite`, and `axe-core` as an exact development dependency. `package.json` gets `"screens": "npm run build && node tools/screens.mjs"`.
2. `npm run screens`, and `npm run screens -- webkit` where WebKit is installed. A game whose screens open otherwise gives `screens`, a table from a name to the `data-key` that opens it (`null` for the start screen). A screen that takes a while to come, such as a park that is loaded first, is `{ open, until }`: `until` is a selector that is there once it has (`.home[hidden]`). Without it, a slow machine looks at the screen before. A screen that one button does not reach, such as a mistake or an end card, has a function as `open`, which gets the page and plays its way there.
3. What it finds and cannot be mended yet goes, line for line as printed, into `tests/screens-known.json`. Nothing new gets past it. A mend that changes what a child sees goes to the owner first.
4. `screens: true` in the call of the shared workflow.

WebKit on Linux is not an iPad: it says that the screens come up in Safari's engine without an error, not how they look or how fast.

## A game measures its words
A word that is wider than its button in one of sixteen languages is easy to miss. `pips-engine/testing/browser/words.mjs` finds it; the screens, the languages and the way there are the game's, in a test of its own.

1. `tightWords(page, { places, room, headroom })` gives one line for each word that does not fit: cut off, past the edge of its place or of the screen, or broken across two lines in the middle. `places` is a CSS selector of the boxes that words must stay in (without it `button, h1, h2, h3`). `room` and `headroom` ask for space to the sides and to the top and bottom, where a button has a ring.
2. A break at a space, a hyphen or a soft hyphen counts as meant, and so does one where `hyphens: auto` is set.
3. `SMALL_SCREENS` are the sizes to look at, and `differingLanguages(locales, words)` leaves out the languages that only show the English words.
4. What it finds is mended in the game: a shorter word, a soft hyphen or more room. A change that a child sees goes to the owner first.

It does not see words that are drawn in a canvas, or that lie over one another.

## A game takes the creatures
Steps 1 to 4 of "A game takes the engine", and then:

1. `render/guests/rig.js` keeps what is the game's own and hands the rest to `createRigged` and `shaping` of `pips-engine/creatures/rig.js`: `createRigged(kind, shape, { name: 'guest', goOver })`. The top of that file says what a kind is. The mesh is called `name`, its ink line `name ink`.
2. **Going over** is `straight` unless the game gives a `goOver` of its own, such as one that backs an animal out of its hole first. `straight` shows how one is written.
3. The sums (`clamp`, `mix`, `ease`, `during`, `arch`, `chance`, `track`, `flight`, `fidget`, `blink`) come from `creatures/motion.js`; a walk from `creatures/gait.js`; legs with paws from `creatures/four-legs.js`; `banded`, `eye` and `limb` from `creatures/shapes.js`.
4. `render/engine/geo.js` re-exports `pips-engine/look/geo.js`, if it does not yet, so that every shape says what it was made from.
5. What only one game has stays in it: its animals, their homes, how one kind of animal holds itself (a penguin, a bird).
6. The game's import rules allow `pips-engine/creatures/` in `render/`.
7. `npm run compare -- <main> <branch> <game>`: not one picture of a guest differs.

## A game takes a whole animal
The gallery shows every one, with its poses, its triangles and the lines to copy. Steps 1 to 4 of "A game takes the engine", and then:

1. Give `createAnimals` the animals of the level, one entry each: `{ kind, extras?, size?, line? }`. An empty entry (a figure the game draws itself) keeps its number free. Its own import rules allow `pips-engine/creatures/`.
2. `set(id, pose)` places one and says what it does; `set(id, null)` puts it away. `update(dt, calm)` every picture. Make only as many as the level has: one that is put away still costs its corners.
3. Poses of every animal: `stand`, `go` (with `far`, the ground covered), `turn`, `leap`, `cheer`, `sleep`. The hedgehog also has `gather`, `peek`, `curl`, `ball`, `climb`, `nest` and `wake`.
4. **Size.** A `size` above 1 makes the ink line wider too. `line: 1` keeps it as wide as on figures of size 1, down to 0.72 of `size`.
5. What it does in a game, and where it goes, stays in the game.
6. A test that nobody touches anybody measures it with `quadBalls(gait, { plan, shape }, spec)` of `creatures/balls.js`; all of them come from the animal's file.

**Burrow** replaced its own hedgehog, drawing and four legs (2026-12-27, its `docs/progress/A3.md`): `render/figures/drawing.js` became a few lines around `createAnimals` (a kind from its list, `size` 0.72 for a little one without a figure), and its other kinds, its little ones and its balls import the hedgehog, `quad.js`, `quad-pose.js`, `animal-parts.js`, `balls.js`, `habits.js` and `ladder.js` from the engine. `npm run compare` and `npm run clip`: nothing differs. `quadBalls` takes the gait itself, not the name of an animal.

**Fireflies** draws its sleeper (since 2026-12-27) as `{ kind: hedgehog, extras: [bedtimeFace(), nightcap()], size: 1.6, line: 1 }` in the nest it has, with `sleep` and `wake`. This changed its look: the owner saw pictures of old beside new first. A dark floor's light edge fills the gaps between the spikes, so it sets `userData.edge = false` on the hedgehog's ink mesh.

**A new animal** is a file in `creatures/animals/` with a kind (the top of `animals.js` says what that is), one with its numbers without Three.js, and a line in `tests/creatures/animals.test.js`. It comes from a finished game.

## A game draws an animal of one piece
After "A game takes the creatures". One kind at a time; the joints, poses, gaits and balls stay the game's.

1. A tool in the game writes the skin: `writeFileSync('rabbit-skin.js', skinText(makeSkin(rabbit)))` with `skin/make.js`. Run it again after a change of the animal's shapes. `tools/skins.mjs` here does it for the hedgehog (`npm run skins`).
2. Draw `skinned(rabbit, rabbitSkin)` (`creatures/skin.js`) in place of `rabbit`. The hedgehog's skin comes with the engine: `creatures/animals/hedgehog-skin.js`.
3. A test per kind: `stampOf(rabbit) === rabbitSkin.of`, so that no changed shape keeps an old skin.
4. **Wings and whatever else moves on its own** must not run into the rest: `{ ...shelduck, apart: /^wing/ }`. Feet with toes or claws stay sharp with `apart: /^paw/`.
   **Look at every kind at Balanced,** where phones and tablets start: one whose legs or marks are lost keeps its stack. On Battery saver every animal stays stacked by itself.
5. **Ears and tails sway on** when the pose says `loose` (0 to 1, less under a roof). Balls that measure the animal take `loosened(numbers, loose)` of `creatures/loose.js` as well.
6. **Measure, then raise the balls, never the limits.** A skin runs a little past the shapes it was made from, and blends where a leg meets the body. A test of every drawn vertex against the balls finds where.

The look changes, so the owner sees old beside new first.

## A game takes the sound
Steps 1 to 4 above, and then:

1. `src/audio/index.js` keeps `createAudio(env)` and hands the game's own things to `createSound` of `pips-engine/audio/sound.js`:

| Argument | What the game gives |
| --- | --- |
| `themes`, `themeForScene` | its own music (`music/themes.js`), each theme under its own `id`, with a `menu` among them. A theme has a written tune (`song`), or says what its music is made up from (top of `audio/music/generate.js`) |
| `sounds` | its book of effects, by name |
| `volumes` | where the sliders start: `DEFAULT_VOLUMES` |
| `hushes` | the effects that end what Pip was about to say (`button` and `undo`) |
| `sfxRoom` | how much of the effects goes into the room (0.1) |
| `pipWait` | the longest Pip waits for an effect that tells something, in seconds (2.5) |
| `createMusic` | only for a music engine of its own on top of the engine's (below) |
| `still` | the effects of something that moves on by itself: they do not hold up the building of notes (none) |
| `tune(music, scene)` | sets the music for a scene, when it has more to set than the theme. `retune()` asks for it again, after what it goes by has changed |
| `busy(scene, moving)` | whether the building of notes has to wait (while something may still move) |
| `createBudget(clock)` | the voices of the effects (12 notes). With `everyStep`, every step of an effect takes one. It may have `clear()`, called when the sound stops |
| `beside(ctx, output, budget, seed)` | sounds that go on by themselves, such as the place round the child: `{ gain, underSpeech, tick(lookahead), stop() }` |
| `env` | for tests |

A game with more in its music than the themes hand in gives `new MusicEngine(ctx, graph, { themes, seed, now, ... })` what differs:

- `dress` gives the theme as it is played now, `instruments` adds some (their wood is a list of `[Hz, how narrow, dB]` for `bodyGain` and `thump`), and `beside(theme)` names the themes whose built notes are held together with it.
- A class that extends it says how loud a layer is (`levelOf`), on which bar a new song begins (`startBar`) and what goes on beside the song (`everyStep`).
- A theme arranged its own way gives `arrange(theme, seed, index)` and `ranges(theme)`, and builds its bars with `openBar` of `audio/music/song.js`. Tunes that take turns call `phraseAt` with `count` and `after`.

A game that owns more than the themes, sounds and sliders, such as what is heard of the place around you, keeps its `createAudio` as a thin layer round `createSound`: it gives the arguments above and adds its own calls. Sunfair does that for its park.

2. A sound of the book is `{ trim, plan }`, with what it needs of: `by`, `lead`, `telling`, `dip`, `gap`, `apart`, `channel`, `cuts`, `call`. What each does stands at the top of `audio/effects.js`. `createEffects(SOUNDS)` gives `soundOf` and `effectPlan`; `planLength` and `playEffect` come from the same file.
3. The recipes import their steps from `pips-engine/audio/steps.js` and their notes from `pips-engine/audio/music/theory.js`.
4. Reading aloud is `createReader` of `pips-engine/audio/read-aloud.js`; `speak` takes `onEnd` and `onUnavailable` and says whether the line was taken, for a game whose own music has to step back. `speechBus` is `pips-engine/audio/speech-bus.js`: there is one, so nothing keeps a copy of its own. A place without `speechSynthesis` hands in `env.lines`.
5. The copies leave the game, with their tests. Tests of its own tunes and sounds stay. A tool that serves `src/` to a browser has to find `pips-engine/` too.
6. `npm run compare:sound -- <main> <branch>`: the same.

`audio.close()` stops every sound and closes the context, for a game that can be left (an app). `reader.close()` does the same for reading aloud.

## A game takes the shared screens
Steps 1 to 4 of "A game takes the engine", and then the files of `src/i18n/`, `src/ui/base/`, `src/ui/prompts/` and `src/ui/settings/` become a few lines each, at the paths they had. The engine's modules import no style sheet: the game's files do.

1. **Words.** The engine registers its own texts. Where a game says something its own way, it keeps only that, in `own-messages.js`, and its `messages.js` is `mergeMessages(shared, own)`, registered again under the same name (`base`, `prompts`, `settings`). Two settings texts are always a game's own: `resetQuestion` and `installSubtitle`.
2. **Style sheets.** `ui/base/index.css` imports the engine's `fonts`, `buttons`, `dialog`, `focus` and `turn`. The files that have `gate`, `settings` and `prompts` import theirs. `variables.css` may say `--turn-words`, `--turn-arrow` and `--gate-pad-low` for itself. The skin stays the game's: `variables.css`, `base.css`, `brand.css`, `settings.css`, `corner.css`.
3. **What a game's dialogs have of their own** goes to `dressDialogs({ bar, watch })` in its `ui/base/dialog.js`, its drawings to `addIcons` in `ui/base/icons.js`, the drawing above a notice to `showNotice(key, { emblem })`.
   **A game that teaches the sums the gate asks** (6 to 9 times 6 to 9, or a plus sum to 116) calls `setChallenge(hardChallenge)` of `ui/base/parental-gate.js` once, at its start.
4. **Around the settings**: `createSettings(root, callbacks, { overlayClass, opened, partShown })`.
   The engine keeps the title, Back and the close button in sight and draws the sign that there is more below (`ui/base/more-below.js`): a game has no rules of its own for them. For its other dialogs a game may hand `watchMore` to `dressDialogs({ watch })` and import `more-below.css`, as Burrow does.
   On their pages, all optional: `extraClear: true` for a game with that setting; `switches(save, change)`, the game's own, each `{ key, drawing, label, help, on, state, onToggle }` with the words already looked up and `drawing` a name of `ui/base/icons.js` (a game adds its own with `addIcons`); `qualities`, a list of `{ id, text }` with `text` a message key, in place of Auto, High, Balanced and Battery saver; `breaks`, what a break can be counted to (0 is off). A game whose store can meet a save of a newer version gives `callbacks.newerSave()` and the word `settings.newerSave`.
5. The tests of the game's screens stay: they see the game's own words and hooks. Tests that only saw the copies leave the game.
6. `npm run compare:screens -- <main> <branch> <game>`: 0 screens differ.

## A game takes the start screen
Steps 1 to 4 of "A game takes the engine", and after "A game takes the shared screens". The engine's modules import no style sheet: the game's files do.

1. **Words.** `ui/home/messages.js` of the game is `mergeMessages(shared, own)` with `shared` from `pips-engine/ui/home/messages.js` and only its own words (`name`, the places, the third screen). The engine has `play`, `level`, `map`, `back`, `soundOn`, `askSound`, `language`, `settings`, `readAloud`, `levels` and `levelDone`; a game with its own placeholder (Wind-Ups' `{n}`) says those again.
2. **The canvas.** `ui/home/stage.js` of the game goes, and with it `src/shared/pace.js` where nothing else takes it. `createStageHost(createView, onSettled)` from `ui/home/stage.js` of the engine has `mount(parent, setup, { quality, room, name, placed })`, `leave`, `rest`, `release`, `none`, `at`, `act` and `stop`. The view of the game has `act` (not `dance`) and `at` (not `pick`). `{ flat: true }` is for a game with drawings of its own where the canvas cannot draw. Without it, a canvas that cannot draw, or is lost, gives one notice and the buttons stay.
3. **The parts** of the start screen, from `ui/home/parts.js`: `playButton`, `playLine`, `placeButton`, `languageButton`, `soundButton`, `settingsButton`, `topRow`, `titleOf`. What is left in the game's `start.js` is its own: the light, the third button, what a tap on Pip does.
4. **The screens**, where a game has a start screen, a map and a third screen: `createHome(root, callbacks, { start, map, more: { name, create }, backSound })` from `ui/home/index.js`. `start` gets `{ callbacks, go, stage, from, hasMore }` and each screen is `{ node, draw(), back?(), close?() }`. `backSound: false` for a game whose Back does not click. The game keeps its `createHome` with the same name, which imports its style sheets and registers its words.
5. **Style sheets.** The game's file imports the engine's first and keeps only what differs, at the top of the file:

   | The game's file | imports |
   | --- | --- |
   | `ui/base/variables.css` | `pips-engine/ui/base/variables.css` |
   | `ui/base/base.css` | `pips-engine/ui/base/base.css` |
   | `ui/settings/settings.css`, `corner.css` | the engine's of the same name; `volume.css` where the game has one |
   | `ui/home/home.css` | `pips-engine/ui/home/home.css`, or `top.css` for a game with another start screen |

   A test of the game that reads a style sheet for a rule that has moved reads the engine's, and checks the `@import`. A rule that stays in the game comes after the engine's, so it wins a tie. A rule moves into the engine only when every line about that selector and property is the same in every game that takes it, also inside `@media`, and no rule that stays would change places with it.
6. `npm run compare:screens -- <main> <branch> <game>`: 0 screens differ.

## A game has the button for the whole screen
- A start screen made with `topRow` has it: nothing to do but move the pin, and look at the top row at 320x568 in the longest language, with the question about sound still open.
- A top row or a menu of the game's own takes `fullscreenButton({ className, style })` of `ui/base/fullscreen.js`. It gives `null` where no full screen is offered, so leave it out then. `className` is the class of the buttons beside it, `style` the prefix of their icons.
- The settings of the engine have the switch by themselves. Settings of the game's own use `createFullscreen()` of `platform/fullscreen.js`, and on `fromHomeScreen()` show the line `fullscreen.homeScreen` instead of a switch.
- A `variables.css` of the game's own takes over the line of `--safe-top` with `env(fullscreen-inset-top)`, and a layout that reads `env(safe-area-inset-top)` itself reads `--safe-top`: an iPad lays its close button there.
- An iPad is offered no full screen in a tab, and the button must not come back there. WebKit leaves the full screen at a quick swipe down and moves the page along with the finger, by a gesture of its own above the page: `preventDefault`, `touch-action`, `overscroll-behavior` and which element is full screen change nothing about it (`WKFullScreenWindowControllerIOS.mm`).

## A game takes the screen of a level
Steps 1 to 4 of "A game takes the engine", and after "A game takes the shared screens". The engine's modules import no style sheet: the game's files do.

1. **Words.** `ui/play/messages.js` of the game is `mergeMessages(shared, own)` with `shared` from `pips-engine/ui/play/messages.js`, registered as `play` as before. The engine has `home`, `undo`, `readAloud`, `soundOn`, `next`, `tired`, `restBreak` and `lastOne`; a game says again what it says differently.
2. **The parts that are the same** go out of the game, and the imports point at the engine: `ui/play/sound-offer.js`, `rest.js`, `settle.js`, `fingers.js`, with `sound-offer.css` and `words.css` imported where the game imported its own. `settle.js` is in step 3.
3. **The wait of new buttons:** `const settle = createSettle(document)` from `ui/play/settle.js`. When a level's buttons come: `settle.guard(node)` on what holds them, and `settle.wait(buttons)`. When a card comes: `settle.guard(card)` unless it stands inside a guarded node, and `settle.wait(card.querySelectorAll('button'), { card: true })`. `data-key="home"` never waits, a button the game has already written `aria-disabled` on stays the game's, so call `wait` after the first drawing of the screen, and a key always counts. A browser test that taps with a finger right after a screen has come waits for `:not([data-settling])`; `page.click` waits by itself.
4. **The card after a level**, where a game's card is the ordinary one: `createCard(result, words, callbacks, look)` from `ui/play/card.js`, with `card.css` imported before the game's own rules. `look` says where the game differs: the `data-key`s, the placeholder of `play.level`, classes, more ways on after the last level.
5. **A finished part and a treasure:** `createPartEnd(result, words, callbacks, look)` from `ui/play/part-end.js`. `look` gives the game's card, the words and pictures, and the same kind of differences. The style sheet of a part stays the game's.
6. **The keyboard's ring:** `ARROWS`, `nextStop`, `beside`, `nearest`, `playButton`, `createMark` and `putMark` from `input/ring.js`, with `ring.css` for the ring `.tap-mark`. `keepStill(canvas, { letThrough })` from `input/still.js` returns what takes it off again.
7. `npm run compare:cards -- <main> <branch>`: 0 screens differ. The browser tests with the keyboard prove the ring.

## A game takes the update bar
The bar that says a new version waits floats over the screen, so nothing moves when it comes. On a wide screen it stands at the bottom; on a phone, an upright tablet and a low screen, where the last buttons stand there, under the top row of the start screen. It has its own words, in 16 languages.

1. On the screen that may offer the update: `if (updateReady) node.append(updateBanner({ onUpdate }))`, from `ui/update/index.js`. Put it last in the screen, not among the buttons: it takes no room there either way, but the rules for the last row of buttons then stay true.
2. One style sheet of the game imports `ui/update/update.css`.
3. The game's own button, its style and its `update` text go.
4. Look at the screen at 320x568, 375x667, 768x1024 and 1024x768: the bar may lie over the drawing or the name, not over a button.

A game with its own words (Pip's Pocket Forts names itself) keeps its own markup with the classes `update-banner` and `update-button`, and takes only the style sheet. It can set `--update-bg`, `--update-button`, `--update-size` and `--update-z`.

## A game takes the platform and app parts
Steps 1 to 3 of "A game takes the engine". Nothing here reads or writes the save.

**In the game stay three small files,** because Vite only fills in `import.meta.env` and `virtual:pwa-register` in a game's own code, and Sentry is a package of the game:

```js
// platform/crash-reports.js
import { createCrashReports } from 'pips-engine/platform/shell.js';

const reports = createCrashReports({
  dsn: import.meta.env?.VITE_SENTRY_DSN || '',
  release: import.meta.env?.VITE_RELEASE || undefined,
  environment: import.meta.env?.MODE || 'production',
  loadSdk: import.meta.env?.VITE_SENTRY_DSN ? () => import('./crash-sdk.js') : undefined,
});
export const crashReportsAvailable = () => reports.available();
export const setCrashReports = (on) => reports.set(on);
export const watchForCrashes = (options) => reports.watch(options);
```

`crash-sdk.js` stays as it is, and `pwa.js` takes `startUpdates` from `platform/shell.js`. Without `loadSdk` nothing is available.

A game that fetches files after its start (pictures, languages, a screen of its own) also calls `makeRoom()` of `startUpdates` on the tap that opens a level, and opens nothing when it says true: a new version has taken over, this page reloads, and its files are no longer there. Do nothing after that: a window that is closed then goes back in the history, and that calls the reload off. A file that changes its form gets a new name as well.

| The game's file | What it becomes |
| --- | --- |
| `platform/back-navigation.js`, `install.js`, `pwa-core.js`, `play-limits.js` | gone; `back-navigation.js` of the engine, `createInstall` of `platform/shell.js`, `levelLimits` or `createPlayLimits({ counts })` |
| `app/loop.js`, `on-new-size.js`, `test-hook.js`, `recovery.js`, `guard.js` | gone; the engine's. A game that judges a slow device itself gives the loop `drawn` and `paused` |
| `app/play-time.js` | gone; `createPlayTime(state)`, and `levelDone()` is now `done()` |
| `app/crash.js` | hands the engine's `connectCrashReports` its own `{ set, watch }` |
| `app/startup-error.js` | calls `showStartupError(error, 'the game’s name')` of the engine |
| `app/button-sound.js` | calls `watchButtons(page, press, { own })`, with `settles: true` where buttons wait a moment when they appear |
| `app/preferences.js` | gone; the engine's. `{ about }` for a game whose page says in each language what it is |
| `app/place-ahead.js` | gone where it is the engine's |
| `ui/base/zoom.js`, `shared/zoom.js` | gone; `guardZoom` of `ui/base/zoom.js`, `isZoomed` of `platform/zoom.js` |

The tests of what left leave too; the engine has them in `tests/platform/` and `tests/app/`. A game keeps what is about its own: that a build without a DSN carries no Sentry (`crash-reports-build.test.js`), that nothing leaves before an adult's yes with the Sentry it has, and that `registerPwa` answers where there is no service worker.

**The notice of a game.** The five puzzle games show Pip above a notice, the engine's notice does not. So they keep `app/recovery.js` and `app/startup-error.js` as a few lines that give their own `showNotice` to `watchContext` (as `notice`) and to `showStartupError`. Without that Pip is gone.

**An app** is built with `resolve: { conditions: ['app', ...defaultClientConditions] }`, `VitePWA({ disable: true, ... })` and no `VITE_SENTRY_DSN`. `platform/shell.js` is then `shell.app.js`: no reports, installed already, no new version, no link out. Leaving out `defaultClientConditions` breaks other packages.

## A game takes the save
Steps 1 to 3 of "A game takes the engine". **The save comes first: a child loses nothing.** A change of the save is a pull request of its own, with nothing else in it.

**In the game stays `platform/store.js`:** its key, its own `sanitize` with its own half-played level, and what it says to the shared store.

```js
import { createFields, isObject } from 'pips-engine/platform/save-fields.js';
import { createStore } from 'pips-engine/platform/store.js';

const fields = createFields({
  volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES, feats: FEATS,
});

/** The order of the fields is part of the check of a save: never sort them. */
function sanitize(input) {
  const raw = isObject(input) ? input : {};
  return {
    solved: fields.levels(raw.solved),
    feats: fields.feats(raw.feats),
    newest: fields.newest(raw.newest, 'part', LEVELS_PER_PART),
    help: fields.help(raw.help),
    ...fields.settings(raw),
    halfway: halfPlayed(raw.halfway),
  };
}

export const { loadStore, readStored, watchStore, saveStore, storageWorks, exportSave, importSave, resetProgress } = createStore({
  key: 'pip-penguins.v1', game: 'pips-penguins', sanitize,
  fresh: () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null }),
});
```

- `game: null` for a save without the name of its game (Wind-Ups), with `beforeEnvelopes` for saves from before the check.
- `forCopy` leaves out of the copy for an adult what is too long to copy.
- `pack`, `unpack`, `longest`, `shorten`, `keepNewer`, `remember` and `readBoth()` are for a save like Sunfair's.
- `VERSION`, the key and the order of the fields do not change.

**Proof, before the pull request,** with the game's `store.js` as it was:

```
git show origin/main:src/platform/store.js > /tmp/store-before.js
# on a copy of the game, after the change:
node --import pips-engine/testing/register.mjs <engine>/docs/reference/store/compare.mjs . 100000 7 /tmp/store-before.js
```

It does the same things to both, and every answer and every byte in the storage must be the same. The game's own `store.test.js` stays and stays unchanged. Then the old and the new build on the same storage in turn, both ways, and after it is live once more with a save that was made before.

## A game takes the state and the menus
Steps 1 to 3 of "A game takes the engine", and after "A game takes the save". Nothing here changes what is stored.

**The journey** (`shared/campaign.js`). The game keeps its table of places and takes the rest:

```js
import { createJourney, partByPart } from 'pips-engine/shared/journey.js';

export const LEVELS_PER_PART = 10;
export const { partOf, levelAt, isOpen, nextLevel, otherLevel, completedPart, finishedParts } = createJourney({
  size: LEVELS_PER_PART, rule: partByPart(), // or oneBehind()
});
```

**Two tabs** (`app/merge-saves.js`): `createMerge({ counts: 'levels', fields })`. A field that both tabs may add to says how: `{ solved: mergeNumbers, feats: mergeList, help: mergeCounts }`, or a function of the game's own, `(base, ours, theirs)`. Every other field goes to the tab that changed it. `playToday` is laid together by the engine; `counts` names what the game counts.

**The state** (`app/state.js` of the game) keeps its own `createState(parts, hooks)`:

```js
const state = createState({
  store: { loadStore, readStored, saveStore, watchStore },
  merge: mergeSaves,
  prefer: (save, previous) => applyPreferences(save, previous, parts),
  crash: (save) => connectCrashReports(save, onCrash),
  onApplied,
  onTakenOver,
});
return createLevels(state, { earn, completed: completedPart });
```

`createLevels` puts `solved` and `keepHalfway` on the state itself (`skipSame` for a game that does not write the same half-played level again). A game lays its own on top the same way: call `state.fresh()` before working something out from the save, then `state.change`.

**The menus** (`app/menus.js` of the game) keeps its own `createMenus` with the same name and calls the engine's with what is its own: `createPrompts`, `createHome: (callbacks) => createHome(root, callbacks)`, `createSettings`, `limits`, `store`, `crashAvailable`, `privacyPage`, and what of `pass`, `prepare`, `onMine`, `holdStage`, `layerStays` and `homeState` it has. It gives back its own `showPart` beside the rest; `home` is what `createHome` made.

A game whose start screen is another one takes `createAround` of `app/around.js` alone and keeps its own Play: it calls `mountSettings()` once, after its start screen. It also calls `warnUnsaved()` when that screen comes: on a device that can save nothing, a card says so once a visit (`createMenus` does this by itself).

**The tests.** The engine holds the state, two tabs, the journey's rules and the menus (`tests/app/`, `tests/shared/`). A game keeps a test with its own save for what is wired: its key, its own fields in two tabs, what solving earns, and its own screens.

**Proof, before the pull request:** `node docs/reference/state/compare.mjs <the game before> <the game after>` in this repository; it says "the same". Then the game's `verify` and browser tests.

## A game takes its board from the engine
What is a game's own stays in the game and goes in as arguments. Its `render/engine/` files become a few lines each.

| The game has | From the engine | What the game gives |
| --- | --- | --- |
| `render/engine/Engine.js` | `createEngine(canvas, { quality, table, tone, board, ink })`, `describeDevice` | its tone, where its sun stands, its ink lines; `table` only if its qualities differ |
| `render/engine/lights.js` | `addLights(scene, { board })`, `useFill` | `board`: `{ at, to, left, right, top, bottom }` of the sun; none for a card or a shelf |
| `render/engine/tone.js` | `toneCurve(curve)`, `FILM` | `FILM`, or a curve of its own |
| `render/engine/quality.js` | everything; `qualityTable(changes)` | what differs from the three qualities |
| `render/engine/warm.js`, `app/warm-up.js` | `warmDraw`, `createWarmUp` | the steps |
| `render/engine/watch-shaders.js`, `shared/pace.js` | `watchShaders`; `createPace`, `createTicker` | nothing; delete the file if nothing imports it |
| `render/engine/materials.js` | `pips-engine/look/materials.js` | what only it has |

- **A canvas that is off the screen:** call `rest(renderer)` when a level is up, and size it again on the way back. It gives back tens of MB on a tablet. `close(renderer)` is for good.
- **A warm-up:** `stop()` ends it, and a later `start()` does nothing, as before. `resume()` goes on where it stopped; `first(steps)` puts steps ahead of the rest.
- **No program made during play:** let a step return `engine.compile()`. It makes the programs of everything in the scene, hidden things too, and the warm-up waits for it without holding up the page. Where the browser cannot compile beside the page (most of Android) it returns at once and the first draw waits, so keep it behind the start screen. The programs of the shadow map are made at a draw, with `engine.warm(part)` as before. Count `renderer.info.programs.length` in a browser test: it may not grow between the first move and the end card.
- **The toon light** is installed when `look/Engine.js` is imported, so a game that takes the engine's board takes the engine's materials with it.
- **Tests of what moved** leave the game too.

## A game takes what its places are made with
Steps 1 to 4 of "A game takes the engine", and then only the parts it has a copy of. The recipes of the places stay in the game.

| The game has | From the engine | What stays with the game |
| --- | --- | --- |
| Land painted far off in triangles (`render/land/paint.js`) | `soup`, `lit`, `rise`, `dome`, `spike`, ... of `world/paint.js`; `tree`, `reed`, `house`, ... of `world/things.js` | which things stand where (its table of names to things), the colours, the haze |
| A place made a step at a time | `inSteps(start)` of `world/place.js`: `start(preset)` gives `{ todo: [...] }` and whatever the steps make | the steps |
| Giving a place back | `freeScenery(object, shared)`; without `shared` no material is freed | which materials are shared |
| The light of a place | `lightScene(scene, { from, sun, sky, ground })` | what else follows the light |
| Gluing shapes, chance that repeats | `glue` of `world/shapes.js`; `seeded`, `random`, `noise` of `world/random.js` | a seed of its own, made with `seeded` |
| `render/scene/timeline.js`, `waiting.js`, `guard.js`, the programs made ahead | `world/timeline.js`, `waiting.js`, `guard.js`; `compiler` and `oneAStep` of `world/prepare.js` | what its guard does with an error: `createGuard(report)` |

1. The game's import rules allow `pips-engine/world/` in `render/`.
2. The names at the paths the game had may stay as a line of re-export, so that its other files and tests stay as they are.
3. `npm run compare -- <main> <branch> <game>`: not one pixel differs.

## A game lets its board stand out
What a child plays with should be louder than what lies round it (R3, [`plan.md`](plan.md) 5c). A game asks for this; without it nothing changes. It changes the look: pictures to the owner first, and `clarity` before and after.

1. `createEngine(canvas, { fresh: true, ... })`. Colours turn into shade and stay their own colour there, every line takes the hue of its figure, and the figures keep their line on Battery saver. It is for the whole page, so it goes to the first engine; a screen that draws before there is one calls `installFreshShade()` of `look/materials.js` itself.
2. As a level is built, before `engine.compile()`: `engine.setPlace(place)`, and `setPlace(null)` for a screen that is no place.

| Part of a place | What it does |
| --- | --- |
| `floor: 'light'` | mat, ice, pale tunnel: the line round figures is darker and 1.8 times as thick |
| `floor: 'dark'` | wreck, roof, pond: a cream edge round the figures, in one more draw of each of them (count the draw calls and triangles against the game's budget) |
| `line: { width, edge, back }` | the width of line and edge in the model's units, and how far back in depth the edge lies: 0.25, and 0.02 at most where figures overlap |
| `mist: { color, strength, grey, around, soft }` | the surroundings step back: towards a paler colour by day, a darker one by night (never grey), losing `grey` of their colour, outside the corners `around` of the board (world points), over `soft` CSS px |
| `below` | the colour of the light from below: snow, sand and grass each their own |

A mesh with `userData.edge = false` gets no cream edge. Use it for a sign of small flat parts, such as a sleeper's z's: the edge fills their gaps and they read as a box.

3. **Only the scenery takes the mist:** materials that `withMist()` of `look/materials.js` has seen. `sceneryMaterial` is one. A game's own material of the scenery goes through `withMist` once; a material that figures wear never does, or they fade with the trees. Scenery drawn with `plainMaterial` moves to `sceneryMaterial`.
4. Nothing that looks like a piece may lie near the board: that is the game's own to see to (CL6).

## A game offers Extra clear
A grown-up's setting for a child who does not see well (CL4, [`research/clarity.md`](research/clarity.md)), off by default. It needs the board of "A game lets its board stand out".

1. **The save** keeps `extraClear` (a boolean, false when it is missing).
2. **The switch:** `createSettings(root, callbacks, { extraClear: true })`. It stands in Accessibility, above the line about the child's quick settings: it is not on the child's first page.
3. **What applies** is `isExtraClear(save.extraClear)` of `ui/base/contrast.js`: the switch or the device's wish for more contrast (Safari 14.1 and later). Apply it again on `onSystemContrast`.
4. **The board:** `engine.setExtraClear(on)`. It takes hold on the place that is set and on those after it. A place may say with `extraMist` what changes of its mist then: the sea or wall right round the board steps back only when its corners lie close to it.
5. **What only the game can take away:** loose things near the board, what lives in the background, confetti. Nothing a child plays with, and nothing that says something about the level.

## A game holds a steady pace
On a device that cannot reach the pace of its screen, 30 even pictures a second look calmer than an uneven 37. A game asks for this (IM4, `look/steady.js`); without it nothing changes.

1. `createEngine(canvas, { pace: 'auto', ... })`. `'steady'` is at 30 from the first picture, whatever quality is chosen: for trying it out.
2. The loop hands the beat on: `createPace().frame(now, { lively, calm, beat: engine.beat })`, asked on every frame. A frame that comes too early gives `null`, so nothing is updated or drawn.
3. What the engine sees is what `engine.render(lively)` is told, so every picture of the loop goes through it.

With `'auto'` and the quality on "auto", two seconds of moving pictures are judged at a time. At 60: a shortfall of a tenth gives a steady 30 at full sharpness. A picture is never made softer for the sake of 60 (0.18.2; before, a small shortfall gave ×0.89 and ×0.79 of the pixels). The slowest few pictures of the two seconds are left out, so that a single hitch costs nothing. At 30, a mean over 36 ms gives ×0.89, ×0.79, ×0.63 and only then "saver". Softer or sharper is taken on at a picture at rest or when a level loads, and nothing is judged until then. A step up comes at a level load; one that does not hold is taken back and no other is tried. A quality that a grown-up chose stays as it is.

A device that is not old and holds its screen's pace gets one step between Balanced and High (LK6, 0.20.0): Balanced with `CRISP` (1.25) times the sharpness, where the screen has pixels to give (a tablet; a small phone already draws all it has). The first slow two seconds give it up, before anything else changes, and it is not tried again in that visit.

## A game lets Pip move the same everywhere
Without it Pip takes one step a picture, so his leap, his wag and the step of a paw differ between a slow device and a fast one (IM6). A game asks for this; without it nothing changes. It changes the movement: the owner sees it first.

1. `createPip({ steady: true, ... })`, for every Pip of the game. He then moves in steps of 1/120 s, as many as the time since the last picture asks for, and is drawn once. One made in steps (`createPipAhead`) takes the same options, from 0.12.1.
2. A game with a `createPip` of its own around the engine's: see that `steady` reaches the engine's. Best set it there, once.
3. Nothing else. `update(dt)` is called as before, at any rate.
4. A game's test that counts on one step a picture (`update` once with a long `dt`, then a look at him) may see him a step early or late.

On a way (`travel`) the game still places him once a picture, so a small difference between rates stays there. A picture at 30 costs about 0.15 ms more on the machine that built it; it was not measured on an iPad.

## A game's map walks through its places
The stretches of the map wear the game's own places, one picture each without its sky, laid over each other like hills, and Pip sits beside the stop where the child is, drawn from the figure itself (LK2, R6). Nothing is drawn anew while the map is open. The way, the stops and the screen come from the engine too; what they look like is the game's. For a game that has no such map yet it changes the look: pictures to the owner first.

1. `tools/map-scenes.js` in the game says what to draw, with the game's own code:

| Export | What it gives |
| --- | --- |
| `map` | `{ folder, places, wide? }`: where the pictures go, under `src/`, the names of the places, and how wide a picture is when 1152 is too much for that many |
| `place(name, canvas)` | `{ renderer, scene, camera, sky, behind, ground? }`: a level of that place as it stands on a tablet, with only the land left visible. `sky` is the colour over the last hills, `behind` the one low down, which is seen between trunks and peaks. Draw the level once with everything before hiding, so that its light is set, and take the mist of a board off (`engine.setPlace(null)`). `ground` is the colour under the foot, when the one that the tool finds there is not right (a rug in the middle of a floor) |
| `pip(canvas)` | `{ renderer, scene, camera }`: Pip alone, as he waits |

And if it needs them:

| Export | What it gives |
| --- | --- |
| `map.things` | `{ <name>: <width> }`: loose things on the map, such as an island. Each becomes a picture cut to its outline, with a class `walk-is--<name>` |
| `thing(name, canvas)` | `{ renderer, scene, camera, edge? }`: that thing alone. `edge: { colour, wide }` lays a line round it, where it would melt into the land behind it |
| `map.pip = false` | no picture of Pip, for a game that draws him itself |
| `map.budget` | KB, where so many pictures need more than 300 |
| `foot: false`, from `place()` | the picture does not fade into its ground colour at the bottom |

2. `npm run map -- <game checkout>`, in the engine. It writes one WebP for each place, `pip.webp` and `places.css` into the folder, and fails when together they pass 300 KB. Look at the pictures. Run it again when a place or Pip changes, and commit what it made. A place seen from straight above has no horizon to lie as a hill: the game's `place()` then sets a lower camera for the picture.
3. **How far the child is:** `progressOf({ size, partOf, isOpen, nextLevel })` of `ui/walk/progress.js`, with the rules of the game's own journey, gives `partsOf(levels, solved)` and `waitingLevel(levels, solved)`. A part has `part`, `place`, `from`, `to`, `slots`, `reached` and `finished`.
4. **The map:** `createMap({ parts, here, fresh, back, words, layers, stop, sign, onPlay, onLayer })` of `ui/walk/map.js` gives `{ node, draw, back, close }`. The game imports `walk.css` and `map.css` of `pips-engine/ui/walk/`, then its `places.css`, then its own style sheet (the engine's modules import none).

| Argument | What the game gives |
| --- | --- |
| `words` | `title`, `place(place)`, `levels({ from, to })`, `level(id)`, `done(id)`: its own texts |
| `layers` | the strokes of the way, from the lowest up. `['edge', 'sand', 'middle']` draws `home-path-edge` and so on; their colours and widths are in the game's sheet, `.home-path.is-lit` where the way is lit |
| `stop(part)`, `sign()` | the drawing of a stop (the button has `is-done`, `is-here` and `is-new`), and of a solved level |
| `extras` | what more stands in the head |
| `onStop()` | a stop was tapped: its sound |
| `bringIn` | `'nearest'` or `'center'`: the level that waits comes into view when a part opens on a low screen |
| `rangeInHead` | the numbers of an opened part stand beside its name too (`home-head-range`), for a low screen |

5. A game whose map is something else (a house, a sea) takes the pieces it can use:

| Piece | What it does |
| --- | --- |
| `ui/walk/pages.js`, `createPages` | an overview and one stop of it opened: the device's back button, and where the focus and the view go |
| `ui/walk/road.js` | `bend`, `acrossRow`, `road`: a winding way in pieces that meet from row to row |
| `ui/walk/walk.css` | the pictures laid over each other. The game says which element is which: |


| Class | Element |
| --- | --- |
| `walk-field` | what scrolls, as wide as the screen |
| `walk-way` | the stretches in it, a column from the bottom up (`flex-direction: column-reverse`) |
| `walk-place walk-at--<place>` | one stretch, ten at most |
| `walk-over` | each row of path and stops: above the pictures |
| `walk-pip` | an element with a size; its picture stands on its floor |

The game may set `--walk-lift` (how far a place reaches into the one above it) and `--walk-room` (the sky over the last one). A screen of one place is one `walk-place` in a `walk-way`: it gets the same sky and hills.

A game with rooms instead of land takes the pictures and Pip, and stacks them itself: Wind-Ups shows a house cut open, a storey for each room, with a toy track instead of a path (its `ui/home/house.css`). It uses `createPages`, and `walk-pip` of `walk.css`. An element that hides what hangs out of it still scrolls when a stop in it is brought into view: let nothing hang out.

A game that goes over the sea does the same with islands: Pocket Forts shows twenty of its own, seen from above, with a bridge from one to the next (its `ui/map/`). It uses nothing of `walk.css`.

6. The pictures are kept offline: add `webp` to `globPatterns` of the service worker.

## A game puts buttons over its board
A board drawn on a canvas cannot be reached with a switch, VoiceOver or Tab. `ui/board-buttons/` lays a real, named button over every place that can be tapped. Nobody sees them and a finger goes through them.

1. Import `pips-engine/ui/board-buttons/board-buttons.js` and `board-buttons.css`.
2. `createBoardButtons({ root, surface, label, press, ring, busy, say })`, in the game's `app/`:

| Argument | What the game gives |
| --- | --- |
| `root` | the element the buttons go first in, before every other button of the page |
| `surface` | the canvas the fingers play on. A touch on it and a click on a button, at the same place within 600 ms, count as one |
| `label()` | the name of the group, such as "Board" |
| `press(id)` | what a tap there does, through the input handlers that a finger uses. No made-up pointer events |
| `ring(stop, fresh)` | the game's own focus ring on a stop, `null` to take it away. `fresh`: the focus has just come there; if not, the ring only comes back or moves |
| `busy()` | something still moves: a press waits, one at most |
| `hurry()` | optional: a press is waiting, so what moves may go by quicker ("A game answers") |
| `say(id)` | after a press, once all rests: what happened, in one short sentence, or `''` |

3. `update(stops)` every frame, or a few times a second: every place that can be tapped now, in reading order, `[]` when no level is being played. A stop is `{ id, x, y, name, size? }`: `x` and `y` are the middle of the thing in CSS px of the window. The `id` stays the same for as long as it is the same place, so that the focus stays on it. The button is 48 px, or `size` if that is more. Where two places lie closer together, or one near the edge of the window, it shrinks so that none lies over another, to no less than 24 px.
4. A name says where it is, then what is there, then what it can do, in every language: "Tunnel 2, left: mole, mole, otter". It never gives away the solution.
5. The canvas keeps `aria-hidden`.
6. A game whose arrow keys or Escape work on the board lets them work from a `.board-button` too.
7. Tests in the game: one level of every idea solved with Tab and Enter alone, and axe on the play screen.

## A game answers
How it feels is described in [`game-feel.md`](game-feel.md). Every part is taken on its own. Colours, shapes and sounds are the game's; calm motion is asked of the game, as `calm` or `calm()`.

| Part | What the game does |
| --- | --- |
| `feel/party.js` | At a win: start the party, then `party.start(showCard, { calm })` and `party.step(dt)` each frame. A tap on the board calls `party.skip()`; leaving the level calls `party.drop()`. When `showCard(skipped)` is told `skipped`, the card takes no finger for a moment, or the same tap presses a button on it |
| `feel/burst.js` | `createBurst({ parent: scene, camera, shape, colours, pull })` once, in the warm-up too, so that its program is made before the first win. `burst(points, how)` in the world, `update(dt)` each frame, `active` keeps the frames coming. Not in calm motion |
| `feel/camera.js` | `createCameraMoves(camera, () => engine)`. `lean(1.06)` at a win, `glide(() => fit())` when the card asks for room, `stop()` before any other fit, `update(dt)` before the fit's own each frame. Not in calm motion |
| `feel/hurry.js` | `createHurry()` in the board: `start(secondsLeft)`, and the movement's clock goes on by `step(dt)`. `createWaiting({ down, move, up })` in the game: while something moves, a finger goes there; `next()` once all rests. A button waits with `later`. Not in calm motion, and what is new in a level is shown at its own pace once |
| `feel/touch.js`, `touch.css` | `createTouchMarks({ sound, calm })`. `ring(x, y)` only where a touch has no answer of its own, `tick()` where it has no sound of its own |
| `feel/passage.js`, `passage.css` | `createPassage({ colours, calm })` for the wave, or `createPassage({ look, calm })` for a picture of the game's own (below). `go(makeNextLevel)` for "Play" and "Next", never for "Again" or a step back; `drop()` when the child goes elsewhere; `busy` for the browser tests, which have to wait for it |

The "give" of GF3, a squash of what is touched, comes with A1.

**A passage of the game's own.** Each game has a passage that fits its world. It gives `createPassage` a `look`: `cover` and `leave` in seconds, `colour` for calm motion, `ratio` (canvas pixels per CSS pixel, 1.5 unless it says), and `scene(ctx, width, height)`, which gives back `paint(phase, seconds)` for `'in'` and `'out'`. Three things hold:

- At `cover` seconds of `'in'` every pixel is covered. The next level is made behind it, and the picture stands still while that is done.
- What can be drawn once (a mat, a wall of earth) is drawn once, in `scene` or before, and then only copied: it runs on an iPad Air 2.
- Safari 15 has no `ctx.roundRect` and no `ctx.filter`.
- `feel/ease.js` has the eases, and `world/random.js` numbers that are the same every time.

## Traps
- **The engine has no script named `prepare`, `build`, `install`, `preinstall`, `postinstall` or `prepack`.** With one of these npm installs the engine's tools and runs it inside every game. A test guards it.
- `three` is a peer dependency at the games' exact version. A second copy breaks `instanceof` and doubles the download.
- `types/` is kept in git, because nothing is built when a game installs the engine. TypeScript reads no exports through `export *` from plain JavaScript in `node_modules` without it.
- `sideEffects` names the CSS files, or a game's build drops them.

- Three.js draws in the order materials were made. A game's own ink line is made after its other materials, and `compare` shows it when not.
- Three.js takes the name of every object from `Math.random()`. `compare` deals the chance anew before the move, so one material more in the engine does not move the dust of a game.
- A material that wears the richer light (`look/rich-light.js`) runs the longer shader also after `show(false)`, with numbers that change nothing: about 2 to 7% more draw time in software drawing. Where a game saves time (Battery saver, an old device), do not `wear` it on what is drawn every frame. What is drawn once and kept can wear it.

More traps of the move are in [`plan.md`](plan.md) section 6.
