# What the games can still share

Written 2026-12-28, after everything of [`plan.md`](plan.md) up to 0.21.0. It says what was still double, what is worth moving, what stays in a game and why, and the packages that
do it. The order is in section 4. **A package here is meant to be built as it stands**, without a new design. Where the code turns out different from what is written here, the code is right: keep the rule
"moving changes nothing that is seen or heard", and write in the report what you found.

**Pip's Sunfair takes part in every package** (asked by the owner on 2026-12-28, after the first version of this page). What it takes of each, what stays its own and why is in section 6; what the engine needs for it is in each package, so that
it is an argument from the start and not a second round.

## 1. What is still double

Counted on the newest `main` of the six finished games and `develop` of Sunfair, without comments and empty lines. A line is double when it stands in a run of five or more that also stands
in another Pip game: **about 67,700 of 409,000 lines**. Of what stands in six games one copy has to remain, so these are ceilings, not what will be saved.

| Where | Double, of all | Package |
| --- | --- | --- |
| `tests/audio`, `tests/ui/*`, `tests/i18n`, `tests/helpers`, `tests/e2e` | 17,600 of 37,000 | T2 |
| `tests/platform`, `tests/app` | 10,200 of 19,900 | with the code they test: D1, D2, D3 |
| `src/platform` | 3,900 of 5,200 | D1, D2 |
| `src/app` | 3,300 of 14,000 | D1, D3 |
| `tools/license`, `tools/privacy`, `tests/tooling`, `.github` and part of `tools/` | about 7,700 | T1 |
| `src/ui/settings` (style sheets, Sunfair's screens), `src/ui/base` | 3,400 of 7,200 | H1, SF4b |
| `src/ui/home` | 2,400 of 6,900 | H1; the map is in 0.21.0 |
| `src/ui/play` | 2,400 of 20,200 | H2 |
| `public`, `index.html`, `tools/brand`, sound pages in `tools/` | about 3,500 | W1 |
| `src/render/stage` | 750 of 7,100 | stays (G1 lapsed) |
| `src/input` | 360 of 2,300 | H2 |
| `src/render/scene`, `places`, `figures` | 500 of 36,000 | stays |
| `src/core`, `src/levels`, `tools/levels` | 650 of 27,000 | stays |

About 4,600 of the test lines test only code that is in the engine already.

## 2. What stays in a game, and why

| What | Why |
| --- | --- |
| Rules, solver, levels, tools that make and check levels | 1 to 5% alike. What is alike (a row of random numbers, a pool of workers, reading a file) is about 120 lines a game |
| Board, pieces, `BoardScene`, places, rooms, guests, treasures and where they stand | 0 to 2% alike. The parts they are made of are in `world/`, `look/` and `creatures/` already |
| `app/main.js`, `game.js`, `touch.js`, `kept-level.js`, `level-stage.js`, `board-stops.js`, `ending.js`, `answer.js` | Wiring of a game's own parts. A shared one would take more arguments than it has lines |
| `render/scene/scenery.js` (Penguins, Starfish) | Alike for 65%, but one opens a porthole and makes shader programs in it, the other hides loose things. Look again if a third game wants it |
| `render/stage/stageScene.js`, `traffic.js`, `effects.js`, `backdrop.js` of Burrow, `print.js` of Fireflies | Same names, other content |
| The coach, Pip's lines, names of the pieces | Each about its own puzzle |
| `audio/sounds/game.js`, tunes and themes | The lists look alike, the values differ on purpose |
| The pointer part of `src/input` | One finger drags, holds, taps or draws: that is how the game plays. Only the keyboard's ring and two guards are shared (H2) |
| `index.html` | Read before anything else is there, with the game's own first picture. A shared test guards it (W1) |
| The save of Forts | Another version and an older key. It works and has users |
| What a save of Sunfair holds, its pictures in IndexedDB, its park and its painter | Section 6 |
| `pwa-core.js` and the play limits of Forts | Another shape: it changes the save in place and knows islands |

## 3. How every package goes

1. **Engine first.** Move the version that holds the others, with its tests. What differs is an argument with today's behaviour as its default. Version, `CHANGELOG.md`, `npm run types`, `verify`, `draw`.
2. **One game goes first**, Penguins unless a package says otherwise. Merge it, look at it live, then the others. The old path stays as a file of one line only where a test or an open branch needs it; in the
   puzzle games change the imports.
3. **One package at a time in a game**, and never beside another thread there. Ask who is busy, look at the open pull requests.
4. A test moves with its code. Before a test leaves a game, name the engine test that takes over, and see it turn red when the code is broken on purpose. A test about the game's own things stays.
5. The document in the game that says where the code is (`docs/architecture.md`) changes in the same pull request.
6. A behaviour that gets better on the way (a guard one game has and another lacks) is a version of its own after the move, and stands in the changelog. A look goes to the owner first.

**Proof**, besides `verify` in the engine and in the game: `npm run try` for all, `npm run compare:screens` for anything in `src/ui`, `npm run compare` for anything that draws, and the browser tests of the game.

## 4. The order

| Round | Packages | Each game gets | After |
| --- | --- | --- | --- |
| 1 | **T2** test kit, **W1** page and pictures | one pull request; nothing changes for a child | T1 |
| 2 | **D1** platform and app parts, with the seam for an app | one | round 1 |
| 3 | **D2** the save, alone | one | D1 live in all five |
| 4 | **D3** state, two tabs, journey, menus | one | D2 live in all five |
| 5 | **H1** start screen and style sheets | one | T1, and the shared update bar. May go before round 2 |
| 6 | **H2** the screen of a level, the keyboard's ring | one | H1 |
| 7 | **G1** the picture of the start screen: lapsed | none | |
| own | **B3a** a list with pictures of what lives in the backgrounds, for the owner to choose from; then **B3b** | none for B3a | now |
| own | **FO1** Pocket Forts takes the loose parts that are the same | one | now |
| Sunfair | rounds 1 to 6, as **SF6**, **SF5**, **SF7** to **SF10**, in that order (section 6) | pushes to `develop` | each round once it is live in the five puzzle games |

Rounds 1 to 4 and 5 to 7 touch different files. Still one at a time in a game. Sunfair may do a round while the puzzle games are at the next one: it is another repository. "The engine part is done" includes the arguments for Sunfair, with a test, also
when Sunfair itself comes weeks later.

## 5. The packages

### T2, the test kit

**In the engine:** a folder `testing/` in the package (`files`, and `"./testing/*": "./testing/*"` in `exports`). Nothing in `src/` may import it; a test checks that. `playwright` and `vite` are the game's own.

| File | From | Argument |
| --- | --- | --- |
| `testing/register.mjs`, `vite-stubs.mjs`, `still.js`, `files.mjs`, `history.js` | `tests/helpers` of the games | `files.mjs`: the root of the repository |
| `testing/fake-audio.js`, `fake-browser.js`, `fake-dom.js` | `tests/audio`, `tests/app`, `tests/ui/settings`; the engine's own copies in `tests/helpers` go | none |
| `testing/settings.js`, `home.js` | `harness.js` of `tests/ui/settings` and `tests/ui/home` | the game's callbacks |
| `testing/sound-rules.js` | `song`, `instruments`, `turns`, `express`, `staying-alive` in `tests/audio` | the game's themes, sounds and mix. It exports functions that make the tests: `songRules({ themes })` |
| `testing/code-rules.js` | `imports`, `modules`, `file-size`, `old-names`, `button-size`, `translation` in `tests/tooling`. T1 (0.22.0) took none of them | the folders and the exceptions of the game. Sunfair's `imports` has its own table of who may use what: the table is the argument |
| `testing/browser/game.mjs` | `serveGame()`, `onATablet`, `shot`, `key` and the list of problems in `tests/e2e/game.mjs`; `gate.mjs`, fingers and keys | save key, `exportSave`, extra options. How a level is played stays in the game. `ready`: what to wait for, and nothing about levels, so that Sunfair can use it (each of its 23 browser tests starts a server and a browser by hand now) |
| `testing/browser/update.mjs`, `turn.mjs`, `refused.mjs`, `worker.mjs`, `programs.mjs`, `privacy.mjs` | the browser tests with those names | the game from `serveGame`, and `open(page)`, which opens a level, or in Sunfair a park |

A game keeps files of a few lines: `updateTests(game)`. `node --test` does not look in `node_modules`, so what is not called is not run: a test in the engine checks that each kit file makes at least one test.

**Out of the games**, because the engine tests it: `ui/settings/settings.test.js` and `gate.test.js`, `ui/base/parental.test.js`, `taps.test.js` and `gate.test.js`, `audio/voice.test.js`, `ui/play/pip-face.test.js`, `render/engine/warm`, `geo` and
`quality` tests, `ui/prompts`, Sunfair's `i18n.test.js`. First move what the engine lacks: `shared/play-time.test.js` and `shared/sideways.test.js`. In each game keep one small test that the settings open with its own callbacks, and one that the cards have its own words.

**Done when** a list in the report names for every removed test the engine test in its place; ten faults put into the engine on purpose (one for each group) turn a test red there; the browser tests of all five games are green in Chromium and, where T1 brought it, WebKit.

### W1, the page and the pictures

**In the engine**, in `tools/page/`, `tools/brand/` and `tools/sound/`, given to the games as T1 did with `tools/check/`: a line in `files` and in `exports` (`"./page/*.mjs": "./tools/page/*.mjs"`):
- `tools/page/plugin.mjs`: a Vite plugin that puts `unsupported.js` in the build and serves it in `npm run dev`. The file is 94% the same in six games. Arguments: the name, and the words a game says differently. It stays plain old
  JavaScript that an old browser can read, without imports. A text for "update Android System WebView" goes in as the argument `app: true`.
- `tools/page/install.mjs`: `manifest({ folder, name, shortName, description, colour, screenshots })` and `offline({ ... })`, which give the two objects for `VitePWA`. The game keeps the call. `offline` takes what only Sunfair has: more kinds of files, more to leave out, `runtimeCaching`, a larger file and `clientsClaim`. What a game does not give is not in the object.
- `tools/brand/make-images.mjs` and the part of `screenshots.mjs` that opens a page and saves a picture. The drawings (`art.mjs`, `name.mjs`) and the list of scenes stay.
- `tools/sound-levels.mjs` and `tools/sounds.html`. Argument: the game's sounds and themes.
- `testing/page-rules.js`: what an `index.html` has to hold (`translate="no"`, the meta line for Google, the boot picture, the script for old browsers) and `unsupported.test.js`.

**Done when** `dist/` of each game is the same before and after, byte for byte, but for hashes in names that follow from it: `manifest.webmanifest`, `sw.js`, `unsupported.js`, `index.html`, `privacy.html`. `npm run images` gives the same pictures. Pocket Forts keeps its own page
(58% alike).

### D1, platform and app parts

No save is read or written differently here: `store.js`, `state.js` and `merge-saves.js` are not touched.

| In the engine | From | Argument, and what to look out for |
| --- | --- | --- |
| `platform/back-navigation.js` | the same in all seven games | none. `NAV_STATE_KEY` stays `__pipNav` |
| `platform/install.js`, `platform/pwa-core.js` | the same in six | none |
| `platform/crash-reports.js` | the same in six | only `scrubEvent`, `isGameCrash` and `createCrashReports({ dsn, release, environment, loadSdk })` |
| `platform/play-limits.js` | the same in five | `createPlayLimits({ counts: 'levels' })` with `add`, `finish` and `more`; Sunfair counts `days`. `today()` in `platform/play-time.js` needs the same word, for the day that starts at zero |
| `app/loop.js` | the same in five | with the hooks `drawn(now, lively)` and `paused()`, so that Sunfair's own judge of a slow device fits |
| `app/play-time.js`, `crash.js` | the same in five, and in Sunfair but for one name | what they import from the platform comes in as an argument. `levelDone` becomes `done`; Sunfair calls it `dayDone` |
| `app/guard.js` | Sunfair's, which also gives back an answer | none; Wind-Ups has a shorter one |
| `app/recovery.js` | the same | what `showNotice` gets when a shader is refused: only Sunfair cannot close that notice |
| `app/on-new-size.js`, `test-hook.js`, `startup-error.js` | the same | `startup-error`: the name of the game |
| `app/button-sound.js` | the same but for a list | `own`: the `data-key`s that make a sound of their own |
| `app/preferences.js` | Penguins, Starfish and Wind-Ups the same | Burrow and Fireflies differ in 2 lines: read why |
| `app/place-ahead.js` | the same in Penguins, Starfish, Burrow | Fireflies is alike for 83%: take it along only if one argument is enough |
| `ui/base/zoom.js`, `shared/zoom.js` | the same in four | Penguins has its own `app/zoom.js` and keeps it in this package |

**What stays in the game: three small files,** because Vite only fills in `import.meta.env` and `virtual:pwa-register` safely in the game's own code, and because Sentry is a package of the game:
```js
// platform/crash-reports.js
import { createCrashReports } from 'pips-engine/platform/shell.js';
const reports = createCrashReports({
  dsn: import.meta.env?.VITE_SENTRY_DSN || '',
  release: import.meta.env?.VITE_RELEASE || undefined,
  environment: import.meta.env?.MODE || 'production',
  loadSdk: import.meta.env?.VITE_SENTRY_DSN ? () => import('./crash-sdk.js') : undefined,
});
```
`crash-sdk.js` and `pwa.js` (which gives `registerSW` to `startUpdates`) stay as they are. Without `loadSdk` nothing is available.

**The seam for an app.** Tried on 2026-12-28 in a copy of Fireflies with Vite 8.4, and it works:
- `package.json` of the engine: `"./platform/shell.js": { "app": "./src/platform/shell.app.js", "default": "./src/platform/shell.web.js" }`, before `./*.js`. Types for both from the web one.
- `shell.web.js` passes on the parts above (crash reports, install, updates, links to outside). `shell.app.js` has the same names and does nothing: no reports, `way()` says `'installed'`, no links.
- A build for the app sets `resolve: { conditions: ['app', ...defaultClientConditions] }`; leaving out `defaultClientConditions` breaks other packages. Everything else, `node --test` too, takes the web one without knowing.
- The app build also needs `VitePWA({ disable: true, ... })` and no `VITE_SENTRY_DSN`. With `disable` there is no worker and no manifest in the build and `virtual:pwa-register` does nothing; with a DSN the file of Sentry is still written, though nobody loads it.
- A test in the engine: both files export the same names. In one game, a build with the condition `app` holds neither the text of the crash reports nor `sw.js`. No app is built or published here.

**Done when** the tests that moved are green, `dist/` of a build without a DSN has no file of Sentry and one with a DSN loads it only after the yes (`crash-reports-build.test.js` stays in the games), `compare:screens` shows no difference, and in the first game, live: install, offline, update and the back button work.

### D2, the save

**The rule: every byte of an old save stays valid, and a new save is byte for byte what the game writes now.** So a tab with the old version and one with the new can live side by side, and going back is always possible.

The code is written and tried: [`reference/store/`](reference/store/).
- `store.js`: `createStore({ key, game, version, sanitize, fresh, beforeEnvelopes, forCopy })` gives the eight functions that a game's `platform/store.js` exports today. For Sunfair, all optional: `pack` and `unpack` (its photos are written small), `longest` and
  `shorten` (at 290,000 characters the oldest photos go), `keepNewer` (a save of a later version is never written over), `remember` (the last three texts are not opened twice), and `newerSave()` and `readBoth()` in what it gives back.
- `save-fields.js`: `createFields(...)` cleans the fields that every game has. **The order of the fields is part of the checksum**; the block from `muted` to `crashPromptDismissed` is the same everywhere, the rest is not.
- `compare.mjs` does the same 20,000 things to a game's own store and to this one, with damaged texts and a full, half full or forbidden storage, and compares every answer and every byte. All five games: no difference. Seven faults put in on purpose were all found.
  Sunfair, with parks, photos, too long a text and saves of a later version: 100,000 steps in four rows, no difference, and of eight faults put in on purpose all were found.
  `puzzles.mjs` and `sunfair.mjs` hold what each game says and the saves it is tried with.

| Game | What it says |
| --- | --- |
| Wind-Ups | `game: null` (no name in the save or its checksum), `beforeEnvelopes: (parsed) => Array.isArray(parsed.solved)` for saves of the first test build, `kept` falls back to `solved`, `mats`, `newest` holds a `set` |
| Fireflies | `forCopy` leaves out `halfway`, whose lines are too long to copy |
| Burrow | `hills`, emptied by starting again |
| Penguins, Starfish | `halfway` stands last |
| Sunfair | its own `save-shape.js` and `save-text.js`, `keepNewer`, `longest`, `shorten`, `remember`; not `createFields`: it keeps fields of a later version, and `calm` may be `null` (section 6) |

Each game keeps `platform/store.js`: its key, its own `sanitize` with its own `halfPlayed`, and its description of a save. `src/platform/store.js` of the engine is the only file there that touches `localStorage`; the lint rule and the engine's rule 4 ("no `localStorage` outside a store") already say so.

**Steps**
1. Engine: move the two files, with the shared part of the games' `store.test.js`. Put in `tests/platform/saves/` three real saves of each game, written by the games as they are now: fresh, halfway, everything solved. Made by a script, not taken from a person.
   A test reads each and writes it back: the same text.
2. Run `compare.mjs` for all five games against the code that is really in the engine, with 100,000 steps, before any game changes.
3. Penguins. Build the old version and the new one, open the old one, play, open the new one on the same storage: the same screen; and back again. Then live, and look at it with a save that was made before.
4. The other four, one at a time, each with step 2 and 3.

**Not in this package:** a new field, a higher `VERSION`, another key, the app's native copy (the argument `storage` is its place), Forts. `keepNewer` for the puzzle games would be a good one afterwards, as a version of its own; it is off here.

### D3, what is around the save

- `app/state.js` and `merge-saves.js`, **in three files**, built ([`progress/D3.md`](progress/D3.md); [`reference/state/compare.mjs`](reference/state/compare.mjs) holds a game against what it was). `state.js`: the save as it is now, another tab, holding and storing, and nothing about levels: `createState({ store, merge, prefer, crash, onApplied, onTakenOver })`. `levels.js`:
  `createLevels(state, { earn, completed })` lays `solved` and `keepHalfway` on top. `merge.js`: `createMerge({ counts, fields })`, where `fields` says per field how two tabs are laid together (`mergeNumbers`, `mergeList`, `mergeCounts`, or a game's own such as Burrow's hills, Wind-Ups' mats and Sunfair's islands).
  Tried in copies of Penguins, Burrow and Sunfair: their own tests of the state, of two tabs and of the menus are green, and 8,000 random pairs of tabs give the same save as the game's own code. Wind-Ups lays `emptiedOwn` and `keepMat` on top and says `set` for `part`; Fireflies does not write a half-played level that is the same.
- `shared/journey.js`: `createJourney({ size: 10, firstLessons: 4, rule })` with `partOf`, `levelAt`, `isOpen`, `nextLevel`, `otherLevel`, `completedPart`, `finishedParts`. Two rules, as two functions: `partByPart({ opensNext: 8, mayMiss: 2 })` (Penguins, Burrow) and `oneBehind()` (Fireflies, Starfish). The table of places
  and Wind-Ups' sets stay. Proof: for 3,000 rows of solved levels, the same answers as the game's own.
- `app/menus.js`: `createMenus(...)` from Burrow, which holds the others: `prepare`, `mine`, a level that is on its way. The game gives its screens and its own `showPart`. Penguins has no guard of its own against a second tap on Play while the level opens: see whether its wave already stops
  that one, and if not, say in the changelog that it gets better. Wind-Ups (64% alike) takes it only if its two extra screens fit as arguments; otherwise it keeps its own.
  Split it in two, because Sunfair shares only the first: `app/around.js`, `createAround(...)`, has what lies over any game (the cards, more play time behind the sum, opening the settings, the question after a crash, "tired", a copy kept and put back, starting again, a new version), and
  `app/menus.js` lays the start screen, Play and the level that is on its way on top. Sunfair forgets its pictures **after** the save is replaced, the others before it: a hook before and one after (`onForget`, `onForgotten`), not another order.

**Done when** the tests of two tabs pass in every game (they are the hardest part: reset in one tab, solve in the other), and `compare:screens` shows no difference.

### H1, the start screen and the style sheets

**Parts, not one big screen.** `src/ui/home/` in the engine:
- `stage.js`, the one canvas that goes from screen to screen: `createStageHost(createView, onSettled)` with `mount(parent, setup, { quality, room, name })`, `leave`, `rest`, `none`, `at`, `act`. From Fireflies, which holds the others. Fireflies and Starfish call `act` `dance` in their own `StageView`: rename it there.
- `parts.js`: `playButton({ sign, words, onClick, aside })` (`aside`: the picture of the island in Sunfair), `placeButton(name, sign, words, onClick)`, `languageButton`, `soundButton` (which asks about sound until it is answered), `settingsButton`, `titleOf(wordmark)`. With these a game's `start.js` is about 40 lines: its light, its own third screen, what a tap on Pip does.
- `index.js`: `createHome(root, callbacks, { start, map, more })`; `more` is the game's third screen with its name (`colony`, `pool`, `hill`, `jars`), which is also its `data-key` and class. Starfish makes no click sound on the way to a screen and the others do: keep that as an argument.
- `messages*.js`: the words that are the same in every language in at least four games (play, back, language, settings, sound, read aloud, list, level). A game lays its own over them with `mergeMessages`.
- Wind-Ups takes `stage.js` and `parts.js`; its house and shelf stay.

**Style sheets.** `settings.css`, `corner.css`, `base.css`, `variables.css` and `home.css` are 73 to 100% the same. The engine gets one of each with what is the same in all games that take it; the game keeps a file with the same name, loaded after it, with only what differs.
**A rule moves only when every line about that selector and property can move, also those inside `@media`.** Otherwise a plain rule in the game's file, now later, wins over a rule for small screens that is now earlier. `compare:screens` in eight languages, at 375x667, 667x375 and 1024x768, must
give no difference. Fireflies and Sunfair also take `volume.css` of the engine: theirs is the same but for a line.

**H1b, a look, for the owner, afterwards:** the games differ in small ways nobody chose. In Starfish and Fireflies the title and Back of the settings stay in sight while the page scrolls, elsewhere not. "There is more below" is an arrow in Wind-Ups, a shadow in Starfish, another one in Burrow, and nothing in the rest (`settings/more.js`, `base/more-below.js`). Proposal: the title stays
everywhere, the arrow of Wind-Ups everywhere, one `ui/base/more-below.js`. Pictures of all five beside each other first.
**Chosen by the owner from pictures of all six, and built in 0.38.0:** both, as proposed. The arrow and `ui/base/more-below.js` are the engine's; Burrow uses them for all its dialogs.

### H2, the screen of a level

- `ui/play/sound-offer.js` and `.css`: the same in five games. `ui/play/words.css`: in four. `ui/play/fingers.js`: Burrow's and Penguins' `coach-watch.js`.
- `ui/play/rest.js`: `createText`, `createRest`, `createAdded`, `createMoreTime`. A line is a text, or as in Fireflies `{ text, nodes }`.
- `ui/play/card.js` and `card.css`, `part-end.js` and `part-end.css`: Penguins, Burrow and Starfish. Arguments: `ends` (Burrow's two extra ways on after the last level), the words and the picture of a finished part and of a treasure. Fireflies and Wind-Ups keep their cards. The `data-key`s (`again` or `replay`, `map` or `next`) and the words' own
  placeholders (`{n}` or `{level}`) differ: they are arguments, not to be made the same, or the browser tests and the translations change along.
- The words that are the same everywhere: next, again, home, undo, list, stop, tired, a break, all done.
- `ui/play/settle.js`, **as two versions.** First the older one (`come`, `takes`), the same in Burrow, Wind-Ups and Fireflies, moves. Then Penguins' newer one, in which every button that has just come waits a moment, goes into all five as a version of its own. Starfish does it with a clock in `play/index.js`. Check in each game that Home answers at once, that a
  key always counts, and that a child who taps on quickly reaches the next level at most 0.6 seconds later than now.
- `input/ring.js`: `nextStop(stops, at, way, { level })`, `nearest`, `beside`, `playButton`, `ARROWS`, `createMark(document)` with `ring.css`. `level` is 0.5, and 8 in Burrow, where the camera looks a little from above. `input/still.js`: the guard that keeps a quick swipe from moving the page. On a zoomed page Penguins lets two fingers through, Burrow and Starfish every finger: an
  argument. What a pointer does stays in each `*Input.js`; Wind-Ups and Fireflies take only what is the same.

**Done when** `compare:screens` with the cards in it (an ordinary one, a treasure, a finished part, the end, a day that is used up, a break) shows no difference, and the arrows, Enter, Escape and Tab do the same in every game (`keyboard.e2e`).

### G1, the picture of the start screen

- `look/print.js`: what stands still is drawn once and copied. Penguins' `backdrop.js` and Starfish's `print.js` are two versions of one idea. They differ in whether the depth of the copy counts, which only pictures can tell; keep it as the argument `inFront` if it matters. Fireflies' has a veil behind the name and stays; so does what Wind-Ups does with its shelf if it does not fit.
- `look/figure-stage.js`: `createFigureStage(canvas, { tone, pictures, room })`: the renderer, how sharp, a lost context, calm, quality, `rest` and `dispose`, for one or two pictures made at the first visit. From Starfish; Penguins, Burrow and Fireflies are alike for 61 to 76%.
- `creatures/hand-shape.js`, the same in three games, 24 lines.

**Lapsed on 2026-12-29, not built.** Its gain is the smallest of this plan and it needs a pass over all five games with a before-and-after proof, and H2 added nothing to the case for it. Take it up when a game needs work on this part anyway.

The smallest gain of all: about 150 lines a game. Do it last, or leave it out when the arguments grow. **Proof:** `npm run compare` for the start screen in three qualities and in every place, and the memory after ten times to a level and back is not higher than before.

### B3a and B3b, what lives in a background

**B3a is a page with moving pictures, and no change in any game.** For each kind below: a loop of a few seconds from the game that has it, and the same made roughly in one or two places of other games where it would suit (a throwaway copy). The owner chooses per line.

| Lives in | What there is |
| --- | --- |
| Burrow | butterflies, dragonfly, birds, moths in the evening, snail, woodlouse, owl, falling leaves, buds that open, grass that moves |
| Fireflies | clouds, ripples in the pond, waves, snow, plants in the garden |
| Penguins | driving snow, northern lights, a whale in the bay, icebergs, a penguin that leaps past, haze |
| Starfish | small fish, a swimmer that passes, kelp, jellyfish, light on the water |
| Wind-Ups | balloons, a pond and a garden in the rooms |

First candidates, because the same animal would be at home there: Burrow's butterflies and birds in Fireflies' garden and Wind-Ups' garden, falling leaves in Fireflies' forest, clouds in Burrow and Wind-Ups, Starfish's small fish under Penguins' ice and in the ponds. Look up how the real animal moves where a game does not have it yet.
Every line also says: what the calm version does, what "Extra clear" hides, how many triangles and draw calls, and that nothing passes behind a piece in a way that makes it harder to see ([`research/clarity.md`](research/clarity.md)).

**Chosen (2026-12-28):** every sketch on the page. The table of what goes where, with its costs and what to watch, is in [`progress/B3a.md`](progress/B3a.md).

**B3b** builds what was chosen: `world/life/<name>.js`, each a function of time and a seed (`{ object, update(t, calm) }`), without `Math.random()`. The game it came from takes it first, with not one pixel changed; then the games that get it, one pull request each, with pictures as chosen. Not more than two living things in a place, within the budgets that are there.

### FO1, Pocket Forts takes the loose parts

**Done** (2026-12-28, [`progress/FO1.md`](progress/FO1.md)): all but the turn screen, which looks different. What follows is the plan as it was.

Forts pins 0.8.0. Its `number-words.js`, `locale-list.js` and `slid-taps.js` are the engine's to the letter; `ghost-taps.js` and `back-navigation.js` but for comments (the last one comes with D1); `turn.js` and `parental-gate.js` differ in 15 and 19 lines.
1. Raise the engine first, alone. Forts uses the music and Pip's voice: `npm run compare:sound` on 0.8.0 and the new version must be the same, or say what changed since.
2. Then the files that are the same. The gate and the turn screen only if `compare:screens` can show no difference; else leave them.
3. Not: the store, the play limits, the updates, the settings, `ui.js`, `styles.css`.

## 6. Sunfair, package by package

By the steps in [`plan.md`](plan.md) section 5a: small pushes to `develop`, the old path stays as one line, look first who is busy in the files, and never put the engine's version over newer work. **It is only about sharing: no new ride, park or package of its own plan.** Say after each step how many kB the first download grew.

In this order, one at a time; SF6 stands before SF5 because it holds the tests that the rest leans on.

| Step | Package | Sunfair takes | Stays its own, and why |
| --- | --- | --- | --- |
| **SF2** | T1, 0.24.0 | licences, compatibility, type check, lint rules, the check of the screens, the bar for a new version | `game.yml` only for the jobs that fit: it publishes from `develop`, shares its browser tests over three runners and has jobs for `clip` and `bake`. The rule about sums that differ between devices, `tools/quick.mjs` |
| **SF4b** | 0.25.0 | the settings; built ([`progress/SF4b.md`](progress/SF4b.md)) | nine words and the look |
| **SF6** | T2, W1 | the helpers, `fake-audio`, `fake-dom`, `fake-browser`, `serveGame` and `onATablet`, the rules for code, songs and pages, the browser tests for the new version, the worker and a phone on its side; `unsupported.js`, `manifest` and `offline`, `make-images`, `sound-levels`, `sounds.html`. Out go its tests of code that is in the engine already (672 lines). The privacy page and its test **when it goes live**, not before | `modules` and `old-names` are lists of its own files; `screenshots.mjs` for the scenes; everything that measures a park (`clip`, `days`, `budget`, `weeks`, `same-day`) |
| **SF5** | D1 | all of the table under D1 but `place-ahead` and `on-new-size`; `shared/pace.js` becomes `look/pace.js`; the web/app seam (`platform/shell.js`) | `preferences.js` (it speaks to its painter, the others to a board), `warm-up.js`, `pictures.js` (IndexedDB), the way it keeps the page from zooming. `daysSince` in `shared/play-time.js` |
| **SF7** | D2, alone | `createStore` with `pack`, `unpack`, `longest`, `shorten`, `keepNewer`, `remember` | `save-shape.js` and `save-text.js`: what a park, a photo and a field of a later version are. `photoIds()`, four lines on `readBoth()` |
| **SF8** | D3 | `state.js`, `merge.js` with `counts: 'days'`, `around.js` | `island()` and how two islands are laid together; choosing an island and a beginning, a park that comes a moment later. Not `levels.js` and `journey.js`: it has no levels |
| **SF9** | H1 | `parts.js` (language, sound with its question, settings, the title, Play), the common words, the common rules of `base.css`, `variables.css`, `settings.css`, `corner.css`, `volume.css` and the top row of `home.css` (about 45 of its 189 lines) | the island behind it, painted in pixels (`backdrop`, `paint`, `scenery`, `rides`, `faces`), its three islands and the free one. Not `stage.js`: there is no 3D canvas to carry along. `createHome` neither: one screen, no map |
| **SF10** | H2 | the words that are the same in every language (home, undo, tired, a break), if H2 brings them as a file of words | the evening card, which has its own wait before it listens, and also asks where the finger came down; the coach; the dock. `ring.js` walks over a board of stops, Sunfair's keys walk over tiles, turn and zoom. No card for a level, no question about sound during play |

**SF10 may turn out to be nothing.** Then write that down and stop; it is not a reason to change the park.

**What Sunfair does not take, and why**
- **G1, B3b as code, P2, P3, A1 to A4, L1, B1, B2.** They draw with Three.js, and nothing in Sunfair's `src/` may. Of what lives in a background only the sums, as numbers, if the owner chooses something for it.
- **The shared map (0.21.0).** It has three islands on its start screen and no journey to walk.
- **Its visitors** stand upright with a cap, are drawn to be read as pixels, and are baked. Another animal there would be another look.
- **`audio/index.js`,** alike for 41%: the park round you and the budget of voices are its own ([`progress/S1.md`](progress/S1.md)). The building blocks under it are shared already.

**One thing extra, with SF6:** `art/kit/animal-geo.js` (160 lines, `blob` and `tube`) is the older sister of `look/geo.js`. Tried on 2026-12-28: with twelve lines that call the engine's and take off its `tint`, `bake --check` finds all 287 models unchanged. `ring` is called `sides` there.

**The saved game comes first.** SF7 is a push of its own, on a day that nobody else is in `src/platform` or `src/app`. Before it: `compare.mjs` against the engine as it really is, 100,000 steps; `tests/app/saves/first-parks.json` read and written back, the same text; Sunfair's own `store.test.js` and `save-kept.test.js` unchanged and green.
Then the old and the new version on the same storage in turn, with parks and photos, in both directions. `VERSION`, the key and the order of the fields do not change. A field of a later version is still kept, and stands **in front of** the known ones.

**Proof on the screen.** `compare:screens` does not know Sunfair (`tools/compare/screens.mjs`; SF4b used a changed copy). SF6 puts its steps in for good: the start screen with no park, with one and with the question about sound, the settings and every page behind them, the cards. The later steps use it.

## 7. Traps found while measuring

- `structuredClone` came with Safari 15.4: not on every iPad that the games run on.
- In a game's own file `import.meta.env` is filled in, in `npm run dev` and in a build. The engine must not read it: under `node --test` it is not there, and the value would belong to whoever built the engine's copy.
- A file in the engine that a test in a game replaces with a stand-in (`fake-browser.js` patches `window`) works as long as it reads `window` when it is called, not when it is loaded.
- `aria-disabled`, `data-key` and class names are used by the browser tests and by the games' own style sheets. A move keeps them, also when two games call the same thing differently.
- Same name, other thing: `backdrop.js` in Burrow, `effects.js`, `guests.js`. Compare the content, not the path.
- The count in section 1 calls a line double when it stands in another game, not when it does the same. Read both before you believe it.
