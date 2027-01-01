# Changes

Versions that change a look say so on top, with "looks".

## 0.52.3

A button that appears again while it still waits is no longer freed by the timer of the first time: it looked ready for a moment in which a tap did not count. No look changes.

- `ui/play/settle.js`: only the last `wait` of a button frees it.
- No need to move a pin for this alone: a game gets it with the next engine it takes.

## 0.52.2, looks

Commit `9e40038`.

The button of the bar for a new version takes the game's font. Looks: it was in the browser's own font (Arial) in every game that gives its buttons no font.

- `ui/update/update.css`: `.update-button` has `font-family: inherit`.
- No need to move a pin for this alone: a game gets it with the next engine it takes.

## 0.52.1, looks

An iPad is offered no full screen in a tab any more. Looks: there the button is gone, and the settings have a line in place of the switch.

- Safari on an iPad leaves the full screen at a drag downwards and moves the whole page with the finger; a page cannot stop that. `createFullscreen().offered()` says no on an iPad, also one that calls itself a Mac. A real Mac keeps the button.
- `createFullscreen().fromHomeScreen()` and the text `fullscreen.homeScreen`: what the settings show there instead. A game with settings of its own does the same.

## 0.52.0, looks

Commit `f41ee35`.

The whole screen in a browser tab. Looks: where the browser offers it, a start screen has one button more, and the settings one switch more.

- `platform/fullscreen.js`: `createFullscreen()`, whether the browser offers the whole screen here, and going in and out (also by the `webkit` names of Safari before 16.4). Not offered to an installed game, nor on an iPhone, which has no such thing for a page.
- `ui/base/fullscreen.js`: `fullscreenButton({ className, style })`, a button that keeps itself in step, or nothing. `topRow` puts it before the sound, so a game on the engine's start screen has it by moving its pin. A game with its own top row or menu calls it.
- The settings have the same as a switch, beside the game's own under "playing comfortably". It is not saved.
- `createSettings` takes `gameMore` in its look: a game's own parts under "The game" in the grown-ups corner, after the picture quality and before putting the game on the device.
- `--safe-top` now also keeps clear of the close button that an iPad lays over a page in full screen (`env(fullscreen-inset-top)`). A game with its own `variables.css` takes the same line over.
- On an iPad a quick swipe down leaves the full screen, and a page cannot stop that: WebKit does it itself. A game must already take a cancelled touch as "nothing happened".

## 0.51.0

Soft shafts of light from above. No look changes for a game that asks for nothing.

- `look/shafts.js`: `createShafts({ list, top, low, colour, alpha, ... })`, shafts of light as under water or through a window, in one draw that adds light. No shader of its own; they stand still.

## 0.50.0

Commit `3fd4368`.

A richer light that a game can ask for, motes, and a soft shade on the ground. No look changes for a game that asks for nothing.

- `look/rich-light.js`: the toon light with a coloured shade, a darker foot with the ground's colour thrown back up, and a narrow rim of the sky, each part apart. `installRichLight(look)` gives it to the whole page, before the first draw. `createRichLight(look, { renderer }).wear(target)` gives it to chosen materials only, on one renderer if asked; `show` switches it, whole or per part, and `change` gives new numbers, without a new shader.
- `look/motes.js`: `createMotes(options)`, dust in the sun or sparks at night in one draw; `update(time, { calm })`, and in calm motion they stand still.
- `look/contact.js`: `contactShade({ lean, dark, depthTest, around })`, a soft shade that multiplies what lies under a thing.

## 0.49.0

Commit `2dcfb7a`.

A game can draw its own passage between two levels. No look changes for a game that does nothing: the wave is as it was.

- `feel/passage.js`: `createPassage({ look, calm })` draws what the game gives it on a canvas over the screen, and keeps the timing: covered, the next level made behind it, gone. `look` is `{ cover, leave, colour, ratio?, scene(ctx, width, height) }`; `scene` gives back `paint(phase, seconds)`. Calm motion fades `colour`. Without a canvas the colour covers. The element keeps the class `pip-wave`, so the tests and calm-motion rules of the games stand.
- `feel/ease.js`: `clamp`, `smooth`, `rise`, `settle` and `glide`, for what a passage draws.

## 0.48.0

Commit `1dbc03d`.

**Looks.** Pip moves differently between two things: nothing for a game to do but take the version.

- `fox/solve.js`: a knee or an elbow no longer whips across its leg when he sits down, gets up, cheers, points or climbs. It keeps to the side a fox has it on, and is worked out as for a leg that is never folded up further than a fox can. Where the paws are does not change. A still pose changes only where a knee or elbow was bent the wrong way or nearly straight along his back: coming down from a hop, holding something down, and a little on a ladder and in the bow.
- `fox/steps.js`: a paw held high, as after a wave, comes down in one movement in about a fifth of a second instead of three pictures.

## 0.47.0

Commit `766470e`.

**Looks.** A game that takes this version and changes nothing has the repairs below. A game with a start screen of its own, which takes `createAround` alone, calls `around.warnUnsaved()` when that screen comes.

- `app/around.js`, `ui/prompts/`: when the device can save nothing (full or blocked storage), a card says so once a visit, to a grown-up: what is played now is gone when the game is closed. In 16 languages. `createMenus` shows it by itself.
- `ui/home/stage.js`: when the picture of the start screen is lost, or cannot be drawn, one notice says so and the buttons stay. Before, a fault without drawings of the game's own went on to the game as an error, and a lost picture stayed blank without a word.
- `app/loop.js`: a fault in drawing came back with every frame. After three in a row the loop stops drawing until the next start.
- `look/place.js`: the line of a place is on the shared material only while the board's renderer draws, so a start screen keeps its thin line.
- `ui/settings/progress.css`: the row of drawings of the grown-ups corner stands 8px apart and uses 8px of the card's side edges, buttons as large as before.

## 0.46.1

Commit `f434dfa`. No look changes. Faults that a look through the engine found are mended. A game that takes this version and changes nothing has them all; a game whose privacy page names the four weeks of play time changes that sentence.

- `platform/back-navigation.js`: a layer that closed and another that opened before `history.go` had answered could make one later Back take two steps, out of the game. The history is now left alone until the answer is there.
- `platform/store.js`: a page of before an update, still open in another tab, wrote away the fields that it did not know. It now writes them back as they stood. This helps from the next version that adds a field.
- `platform/store.js`: a restored copy no longer sets back the time that was played today. What the device counted today stays.
- `platform/play-log.js`: a clock that was far ahead once emptied the history for parents. The last 28 days **with play** are kept, not 28 days of the calendar. The page shows the same as before.
- `audio/read-aloud.js`: on a device without any voice the read-aloud button stayed and did nothing. After a wait it is no longer offered, until a voice is listed. A button that is already on the screen stays until that screen is left.
- `look/warm.js`: a fault while preparing a level could leave the board hidden.
- `ui/base/dialog.js`: of two dialogs over each other, only the upper one hears Escape and Tab, and a dialog that opens another when it closes leaves the focus with it.
- `ui/base/gate.js`: the wait after wrong answers is counted on `performance.now()`, so setting the clock back no longer makes it hours.
- `app/menus.js`: when a level could not be made ready, Play answers the next tap again.

## 0.46.0

Commit `3f7dfa0`. **Looks**, only in a game that takes part: the grown-ups corner gets a first part, "How it is going", and on a phone its parts are one row of drawings. A game that takes this version and changes nothing stays as it is. How a game takes part: [`docs/how-to.md`](docs/how-to.md), "A game says how it is going".

- `platform/play-log.js`: the days before today, four weeks of them (`cleanLog`, `fileDay`, `playedDays`, `mergeLog`). A game whose save has `playLog` keeps them.
- `ui/settings/corner-progress.js` and `progress.css`: the page. Tiles to see in one look, details behind a tap. A game gives `progress()`; `ui/settings/progress-journey.js` makes it for a game of levels.
- Starting over in a game with `playLog` also forgets the date of a day that is over, so that it leaves the page.
- `testing/fake-dom.js` takes a string in `append` and has a `style`; `testing/settings.js` takes `progress`.

## 0.45.0

Commit `1f0c81d`. No look changes. An update no longer leaves a page of before running with the files of the new version. An iPad may stop a hidden page between the change of worker and the reload; it then went on when the app was taken up again, and what the game fetches after its start was gone or unreadable. A game that takes this version and changes nothing has the repair.

- `platform/pwa-core.js`: such a page reloads when it is seen again on the start screen, within 5 seconds. As before never over a level or a dialog (`canApply`), and not while somebody already looks at the start screen.
- `startUpdates` also gives `makeRoom()`: it reloads when a new version has taken over from this page, and says whether it does. A game that fetches files after its start asks it before it opens a level ([`docs/how-to.md`](docs/how-to.md), "A game takes the parts round it").
- `testing/browser/update.mjs`: `updateTests` plays it.

## 0.44.0

Commit `65c7e77`. No look changes. A fox that travels can do things of the game's own on his way ([`docs/how-to.md`](docs/how-to.md), "A game takes the engine", step 6). A game that takes this version and changes nothing stays as it is.

- `fox/travel-moves.js`: `travelWith(own)` beside `TRAVEL`. Each of `own` gives a sheet for how far through it he is, and `act` calls it by its name; one pose turns into the next as with the others.
- `act` takes such a name, and hands what the game gives along with it to the sheet.

## 0.43.0

Commit `c381344`. No look changes: nothing in `src/` is different. A game's browser tests can ask which words do not fit ([`docs/how-to.md`](docs/how-to.md), "A game measures its words"). A game that takes this version and changes nothing stays as it is.

- `testing/browser/words.mjs`: `tightWords(page, { places, room, headroom })` names every word that is cut off, stands past the edge of its button or heading or of the screen, or is broken across two lines in the middle. `SMALL_SCREENS`, `settled` and `differingLanguages` go with it.

## 0.42.0

Commit `634b674`. No look changes and no sound changes. A game with more to hear than themes, effects and sliders can take `createSound` too, so it keeps no copy of the engine's sound ([`docs/how-to.md`](docs/how-to.md), "A game takes the sound"). A game that takes this version and changes nothing stays as it is.

- `audio/sound.js`: `createSound` takes `still`, `tune`, `busy`, `createBudget` and `beside`, and gives `retune()`.
- `audio/effects.js`: `stepLength` is exported. `playEffect` takes `important`, and with a budget that says `everyStep` every step takes a voice.
- `audio/effect-turns.js`: how effects take turns, moved out of `sound.js`.
- `compare:sound` is steady for a long script such as Sunfair's: the page holds on to its audio nodes, and a second that comes out in two ways is rendered again.

## 0.41.0

Commit `8ebe63f`. No look changes: nothing in `src/` is different. A game's commit hook can run what belongs to a change instead of all its tests ([`docs/how-to.md`](docs/how-to.md), "A game takes the quick check"). A game that takes this version and changes nothing stays as it is.

- `tools/check/quick.mjs` (`quickCli`): lint, types and dead code, and the tests of what changed since the base branch: those of the folder and those that import a changed file.
- `testing/part.mjs` (`partOnly`, `casesOf`): a long test file takes a part of its cases when nothing that it measures changed, and is left out when it cannot.
- The test of dialogs on the back button (`ui/base/layer.js`) is here now; a game drops its copy.

## 0.40.0

Commit `c726710`. No look changes: a game that takes this version and changes nothing asks the same question as before. For a game that teaches the sums the parental gate asks, there is a harder one.

- `ui/base/parental-gate.js`: `hardChallenge` asks 13 to 19 or 23 to 29, times 6 to 9, in words. A game calls `setChallenge(hardChallenge)` once, at its start, and `ui/base/gate.js` asks it through `nextChallenge()`.
- `testing/sums.js`: `everySum()`, every question the gate can ask. `answerGate` of `testing/browser/gate.mjs`, the settings harness and `compare:screens` find the harder ones too.

## 0.39.1

No look changes. A finger that came down on a button during its wait no longer presses it when a slow device hears of the tap after the wait is over (`ui/play/settle.js`). Games take this version, not 0.39.0.

## 0.39.0

No look changes. A button that has only just appeared can wait in every game as it did in Penguins (H2 of [`docs/sharing.md`](docs/sharing.md), [`docs/progress/H2.md`](docs/progress/H2.md)). A game that takes this version and changes nothing stays as it is.

- `ui/play/settle.js`: `wait(buttons, { card })` and `guard(node)`. A finger counts on a new button after 0.6 seconds, on a card only after a pause in the tapping as well, at the latest after 2 seconds. Home and keys answer at once. A button the game has switched off itself is left alone, and one it writes `aria-disabled` on waits without it. `come` and `takes` stay for a game that has not moved yet.
- `app/button-sound.js`: a tap on a button that waits this way is silent.

## 0.38.1

The sign that there is more below takes no room in the card. In 0.38.0 a dialog that was still being filled got the sign and then kept it, over a card that fits: games take this version, not that one.

## 0.38.0, looks

Commit `80d3ad8`. Chosen by the owner from pictures of all six games. In every game the settings now do the same two things, which some games did not:

- The title, Back and the close button stay in sight while the page below scrolls (`ui/settings/settings.css`); so do the parts of the grown-ups corner beside it on a wide screen.
- One sign that there is more below, an arrow over a fading last row: `ui/base/more-below.js` and `more-below.css`, on in the settings of every game without its asking. A game that had a sign of its own, or rules of its own for `.settings-head`, `.settings-back` or the close button of the settings, drops them.

## 0.37.0

Commit `e1cf598`. No look changes: nothing a game has is different. The screen of a level and the keyboard's ring can be shared (H2 of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the screen of a level", [`docs/progress/H2.md`](docs/progress/H2.md)). A game that takes this version and changes nothing stays as it is.

- `ui/play/`: the offer of sound in Pip's bubble, the lines a card reads aloud and what it says about resting, the wait before a card takes a tap, the watch for a finger, the card after a level and the two lasting rewards, the rules that keep words whole, and the words that are the same.
- `input/ring.js` and `ring.css`: the ring of the keyboard. `input/still.js`: a swipe over the board does not move the page.
- `compare:cards`: the screen of a level with every card on it, side by side for two checkouts of a game.

## 0.36.0

Commit `af39d03`. No look changes: nothing a game has is different. The start screen and the style sheets of the games can be shared (H1 of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the start screen", [`docs/progress/H1.md`](docs/progress/H1.md)). A game that takes this version and changes nothing stays as it is.

- `ui/home/`: the one canvas of the screens before a level (`stage.js`), the parts of a start screen (`parts.js`), the screens and the way back (`index.js`) and the words that are the same.
- `ui/base/variables.css`, `ui/base/base.css`, `ui/settings/settings.css`, `ui/settings/corner.css`, `ui/home/top.css`, `ui/home/home.css`: what is the same in the games' style sheets.
- `compare:screens` also takes a phone-sized low window, the start screen on the way and the screen beside the map.

## 0.35.0

Commit `d88bde9`. No look changes: nothing a game has is different. What lies around the save can be shared (D3 of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the state and the menus", [`docs/progress/D3.md`](docs/progress/D3.md)). A game that takes this version and changes nothing stays as it is.

- `app/state.js`, `app/merge.js`, `app/levels.js`: the save as it is now, two tabs on one save, and a level that is solved or half played.
- `shared/journey.js`: parts of ten and which levels are open, with the two rules the games have.
- `app/around.js`: the cards, more play time, the settings, the question after a crash, a copy kept and put back.
- `app/menus.js`: Play and a level on its way, on top of `around.js`. A game that takes it gets the guard against a second tap on Play where it had none; the wave already stopped that tap, so nothing shows.

## 0.34.0

No look changes: nothing a game has is different. The save of a game can be shared (D2 of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the save", [`docs/progress/D2.md`](docs/progress/D2.md)). A game that takes this version and changes nothing stays as it is.

- `platform/store.js`: `createStore()`, the key with its backup copy, export, restore and starting again. It is the only file here that touches browser storage.
- `platform/save-fields.js`: `createFields()`, the fields that every game with levels cleans in the same way.

## 0.33.0

No look changes, and nothing in `src/`. What Sunfair needs to take the test kit, the page and the pictures (SF6 of [`docs/sharing.md`](docs/sharing.md)); a game that changes nothing stays as it is.

- `testing/browser/turn.mjs`: `ownSize: false` for a game whose canvas is always the whole window, so there is no test of a canvas that gets a new size without a word from the window.
- `testing/sound/express.js`: `always`, sounds that must be among those played often.
- `tools/sound/levels.mjs`: `more` also gets `levels`, what each effect and line measured.
- `compare:screens`: a game that is a park (`screens.park` in `tools/games.json`, with its save key) is compared on its start screen with the question about sound, with no park and with one, its settings and every page behind them, and the cards. `screens.hide` names what never stands still. The browser draws without partial redraws, so that two runs of the same build give the same screens.

## 0.32.0

No look changes: nothing a game has is different. New in `world/life/` (B3b, part 3, [`docs/progress/B3b.md`](docs/progress/B3b.md)): the turtle and the jellyfish with their rig, as Starfish has them, the humpback's shape, as Penguins has it, `swimmer()` for one that passes and `whale()` for a whale that swims by far off. No game takes them yet.

## 0.31.0

Commit `e48e60e`. No look changes: nothing a game has is different. The platform and app parts of the games are shared (D1 of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the platform and app parts", [`docs/progress/D1.md`](docs/progress/D1.md)). A game that takes this version and changes nothing stays as it is.

- `platform/`: the back button, install, updates, crash reports, the play limits and whether the page is zoomed; `ui/base/zoom.js`.
- `app/`: the frame loop, play time, crash reports, the guard, a lost WebGL context, a new size, the test hook, the start-up error, the button sound, the saved choices and the places made ahead.
- `platform/shell.js`: what differs between web and app. A build with the export condition `app` gets a version that does nothing.
- `today()` of `platform/play-time.js` takes what a day counts.

## 0.30.0

No look changes: nothing a game has is different. New in `world/life/` (B3b, part 2, [`docs/progress/B3b.md`](docs/progress/B3b.md)): light on water, reeds, bunches of balloons and a school of small fish, each ready made as `{ object, update(t, calm) }`. No game takes them yet.

## 0.29.0

No look changes: nothing a game has is different. New in `world/life/` (B3b of [`docs/sharing.md`](docs/sharing.md), part 1, [`docs/progress/B3b.md`](docs/progress/B3b.md)): butterflies, birds, dragonflies, an owl, a snail, falling leaves and buds, as Burrow draws them, each also ready made as `{ object, update(t, calm) }` for another game.

## 0.28.0

No look changes, and nothing in `src/`.

- `check/screens.mjs`: the game is served on port 4183. WebKit refuses 4190, so the check failed there for every game.

## 0.27.0

No look changes, and nothing in `src/`.

- `check/screens.mjs`: a screen can say when it is there, `{ open, until }`. A slow machine looked at the start screen while a park was still loading.

## 0.26.0

No look changes, and nothing in `src/`. The test kit and the parts that build a game's page are shared (T2 and W1 of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the test kit" and "A game takes the page and the pictures"). A game that takes this version and changes nothing stays as it is.

- `testing/`: the helpers and fakes, the harnesses of the settings and the start screen, the rules for sound, code and pages, and the browser tests.
- `page/plugin.mjs`, `page/install.mjs`: the script for old browsers, the manifest and the service worker's lists.
- `brand/`, `sound/`: the icons and launch images, the pictures of the game, how loud it sounds, and the sound board.
- `check/compat.mjs` no longer asks for `public/unsupported.js`: it checks the one in the build, and the game's own when there is one.

## 0.25.0

No look changes. The settings take what only Sunfair has as arguments (SF4b of [`docs/sharing.md`](docs/sharing.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the shared screens"). All are optional; a game that gives none stays as it is.

- `createSettings(root, callbacks, { switches, qualities, breaks })`: switches of the game after the others, on the first page and under accessibility; its own picture qualities; what a break can be counted to.
- `callbacks.newerSave()`: the warning `settings.newerSave`, a word the game brings, when a save from a newer version of the game is in the way.

## 0.24.0

**Looks, only the "new version" message of a game that takes it:** it floats over the screen, as in Pip's Pocket Forts, and no longer takes a place between the buttons. On a tablet on its side and on a desktop it stands at the bottom, on a phone and an upright tablet under the top row, so that it covers no button ([`docs/how-to.md`](docs/how-to.md), "A game takes the update bar"). Nothing else changes.

- `ui/update/index.js`, `update.css`: the bar, with its words in 16 languages.

Commit `ac57726bce335eb2fd9e3d11f5d3877c4d9b0f40`.

## 0.23.0

No look changes, and nothing in `src/`. A check of the screens for the games (T1 with AX8, [`docs/how-to.md`](docs/how-to.md), "A game looks at its screens"). A game that takes this version and changes nothing stays as it is.

- `check/screens.mjs`: start, map, settings and a level on a phone and a tablet, without errors and requests elsewhere; with axe also what it refuses, letters under 14 px and buttons under 44 px. In Chromium and in WebKit.
- The shared workflow runs it when a game asks with `screens: true`.
- The licence check allows `axe-core` (MPL-2.0) as a development package.

Commit `8cf4ba556046ba9fed5f7545ec87b02b0cb6a2df`.

## 0.22.0

No look changes, and nothing in `src/`. The checks of the games are shared (T1, [`docs/progress/T1.md`](docs/progress/T1.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the checks"). A game that takes this version and changes nothing stays as it is.

- `check/licenses.mjs`, `compat.mjs`, `typecheck.mjs`, `lint-rules.mjs`, `privacy.mjs` (in `tools/check/`): what five games and Sunfair each had a copy of.
- `.github/workflows/game.yml`: the checks, browser tests, measuring and publishing of a game, to be called from its own workflow ("A game takes the shared workflow").

Commit `cb7e26d33c4d9f16f8039f48ee4c9c0686e649c3`.

## 0.21.0

No look changes. The map of the games is shared ([`docs/how-to.md`](docs/how-to.md), "A game's map walks through its places", [`docs/progress/R6.md`](docs/progress/R6.md)). A game that takes this version and changes nothing stays as it is.

- `ui/walk/map.js`, `map.css`: the winding way with its stops, Pip beside the one where the child is, and the levels of a part.
- `ui/walk/progress.js`: which parts are reached and finished, and which level waits.
- `ui/walk/pages.js`, `road.js`: its pieces, for a map of another kind.
- `npm run compare:screens` looks at the map too, with four sizes at four points of the journey; `map` at the end for only that.

Commit `ab765e993c5923931f67c14745d716e37bd6d5f5`.

## 0.20.0

**Looks, only on a device that has time to spare:** a sharper picture on Balanced (LK6, [`docs/progress/R9.md`](docs/progress/R9.md)). A game with a `pace` that draws on "auto", on a device that is not old and holds the pace of its screen, goes at a level load to `CRISP` (1.25) times the sharpness, on an iPad about one and a half times the pixels, before it tries High. It is given up first when pictures get slow, and never goes under what Balanced draws. An old iPad, a phone that already draws all it has and a chosen quality stay as they are. A game takes it with the new version; nothing else changes for it.

Also in this version, and nothing in `src/`:

- `npm run map`: loose things on a map (`map.things`, `thing()`), a map without Pip's picture, a budget of its own ([`docs/how-to.md`](docs/how-to.md), "A game's map walks through its places").

Commit `c83c8c6a9680e3245ded145bcc922303afe8d67b`.

## 0.19.0

No look changes: what the games build with it is the same, byte for byte (B1 and B2, [`docs/progress/B1.md`](docs/progress/B1.md), [`B2.md`](docs/progress/B2.md), [`docs/how-to.md`](docs/how-to.md), "A game takes what its places are made with"). A game that takes this version and changes nothing looks the same.

- `world/paint.js`, `world/things.js`: the land far off, painted in triangles, and its things (tree, reed, house, coral, ...).
- `world/place.js`, `shapes.js`, `random.js`: a place made in steps, its light, giving it back, gluing shapes, chance that repeats.
- `world/timeline.js`, `waiting.js`, `guard.js`, `prepare.js`: what moves on the board one after another, what waits, leaving out a part that throws, and making shader programs ahead.

Commit `9ceb56eb1ff6b7e37d8bc4715d9546e52bee5ecf`.

## 0.18.2

**Looks, only on a device that is a little too slow:** no softer picture for the sake of 60 (`look/steady.js`). It goes straight to a steady 30 at full sharpness, and only one that cannot hold 30 gets softer. Before, it first drew with ×0.89 and ×0.79 of the pixels, which showed on an old iPad from the second level on. The slowest few pictures of the two seconds that are judged are left out, so that a single hitch costs no sharpness. A game takes it with the new version; nothing else changes for it.

Commit `743aa59fe0a149ffa2cd5783e585c752dde2d4bc`.

## 0.18.1

No look changes.

- `fox/face-flat.js`: Pip's face without a shader, `faceVertex` and `paintFace`, for a tool that draws him from his shapes (Sunfair's bake). The drawing test paints the same patch of his head with it and with `face-paint.js`, and every pixel has to agree.
- `openDialog`'s `close()` takes its argument as optional, also for a type checker.

## 0.18.0

**Looks, only for a game that asks:** an animal of one piece (stacked as before on Battery saver), with eyes like Pip's, and ears and tails that sway on (AN2, AN3, [`docs/progress/R7.md`](docs/progress/R7.md), [`docs/how-to.md`](docs/how-to.md), "A game draws an animal of one piece"). A game that takes this version and changes nothing looks the same.

- `creatures/skin.js`: `skinned(kind, data)`, `stampOf(kind)`. `skin/`: the maker of a skin and what reads it. `creatures/animals/hedgehog-skin.js`: the hedgehog's.
- `creatures/loose.js`: springs for ears, tail, head and belly; `Pose` has `loose`; the balls of `quadBalls` take it into account.
- The device page measures four animals close up, stacked and of one piece.
- `tools/pip-fox/field.mjs` and `simplify.mjs` are now `src/skin/field.js` and `simplify.js`; Pip's numbers are the same.

Commit `4ab737efb3f5ee048df6bcf2a008ab14c1407784`.

## 0.17.0

No look changes: nothing is different in a game until it takes the walk. The map as a walk through the real places (R6, LK2, [`docs/progress/R6.md`](docs/progress/R6.md), [`docs/how-to.md`](docs/how-to.md), "A game's map walks through its places").

- `ui/walk/walk.css`: each stretch of a game's map wears the picture of its place, as a hill before the next, full width, with sky over the last one.
- `npm run map`: takes those pictures and one of Pip with the game's own code (`tools/map-scenes.js`), and writes the style sheet that goes with them.

Commit `7b36f641dcd5f0f52acba11081c65b6a5d786b78`.

## 0.16.0

**Looks, only where a game asks for it.** The engine part of one family of games (R8, [`docs/progress/R8.md`](docs/progress/R8.md), [`docs/how-to.md`](docs/how-to.md), "A game offers Extra clear").

- "Extra clear" (CL4), a setting that is off by default: `setExtraClear(on)` of an engine thickens the line round the figures (on Battery saver too), widens the light edge on dark floors and sends the surroundings further back, on the place that is set.
- `createSettings(root, callbacks, { extraClear: true })` adds its switch to Accessibility, in sixteen languages. `ui/base/contrast.js` turns it on by itself when the device asks for more contrast.
- `ui/base/icons.js`: `again`, two arrows round, for the button that starts a level anew. `restart`, one arrow round, looked like Step back.

## 0.14.1

No look changes. **Take this and not 0.14.0 for the shared screens:** in a build, 0.14.0 lost what a game imports only for its effect, so the notices for a lost or refused picture showed their keys, the focus ring did not show and the heading face was not asked for early. A game's own test page without `toggleAttribute` can open the settings, and `npm run compare:screens` hides every drawn picture, not only the board's: a second canvas behind a dialog made screens differ on their own.

Commit `b6fbc2092ad08d59c4629a4d2dea0e19b5a031c9`.

## 0.14.0

No look changes: nothing is different in a game until it takes these files, and then nothing on a screen either. The screens and words that the games had copies of are the engine's (U1, [`docs/progress/U1.md`](docs/progress/U1.md), [`docs/how-to.md`](docs/how-to.md), "A game takes the shared screens").

- `i18n/`: the sixteen languages and numbers in words. `mergeMessages(shared, own)` lays a game's own words over shared texts.
- `ui/base/`: the dialog, the sum for grown-ups, the notice, the turn-your-phone screen, the guards for taps, calm motion, the drawings of the buttons and their style sheets. `dressDialogs` adds what a game's dialogs have of their own, `addIcons` its drawings.
- `ui/prompts/` and `ui/settings/`: the cards over the start screen, the settings, the language picker and the grown-ups corner, with their words. `createSettings` takes a third argument for what a game does around the dialog.
- `platform/play-time.js` and `platform/sideways.js`: the sums of the play limits, and whether a phone lies on its side.
- `npm run compare:screens`: pictures of a game's screens, before and after.
- A new optional peer, `@fontsource-variable/bricolage-grotesque`, for `ui/base/fonts.css`.

Commit `dfaf85fbfdc0c66f8a2de37e7676179df9e3cd7b`.

## 0.13.2

No look changes with movement. In calm motion the ring of `feel/touch.css` and the fade of `feel/passage.css` show again in a game that stops every animation when calm (`.calm * { animation: none !important }`): there the ring never showed and the wave was a flash. A game on an earlier version leaves the two out of its own rule: `.calm *:where(:not(.pip-ring, .pip-wave))`.

## 0.13.1

**Looks, only in the gallery: no game takes the bedtime face yet.** The hedgehog in its nightcap has a larger head (1.55 times, was 1.3) and larger white eyes when it wakes, after the owner saw both in Fireflies.

- `bedtimeFace({ head, eyes })`: `eyes` is new, how much larger again the white eyes are (1.1).

Commit `236278b4a0815599fe8379aaae1e26fcda2ee89c`.

## 0.13.0

No look changes: nothing is different in a game until it takes the hedgehog. The first whole animal to pick from (A3, [`docs/progress/A3.md`](docs/progress/A3.md), [`docs/how-to.md`](docs/how-to.md), "A game takes a whole animal").

- `creatures/animals.js`: `createAnimals`, all whole animals of a level in one mesh with one ink line. `animalSteps` makes their shapes a step at a time.
- `creatures/animals/hedgehog.js`: Burrow's hedgehog, to the last number, with two poses more, `sleep` and `wake`.
- `creatures/extras/nightcap.js` and `bedtime-face.js`: what it wears to bed. The face makes its head larger, draws clear lines when it sleeps and large white eyes when it wakes.
- `creatures/quad.js`, `quad-pose.js`, `animal-parts.js`, `balls.js`, `habits.js`, `ladder.js`: four legs moved by numbers, the pieces of an animal, the balls that measure it. `motion.js` has `now`.
- A gallery section with the hedgehog: its poses, its triangles and the lines to take it.

Commit `a6cbdfdd8931e9af2852c13c8ab8b9f29a227353`.

## 0.12.1

No look changes.

- `createPipAhead` takes every option of `createPip`. It took `preset`, `chin` and `sits` only, and dropped `steady`, `side`, `seed` and the rest without a word.

Commit `4328f047967744c3e2ab2c3f686d8371bb72ab1b`.

## 0.12.0

**Looks, only where a game asks for it.** Nothing is different until a game gives `steady: true` to `createPip` (IM6, [`docs/progress/IM6.md`](docs/progress/IM6.md), and [`docs/how-to.md`](docs/how-to.md), "A game lets Pip move the same everywhere").

- With `steady`, Pip moves in steps of 1/120 s whatever the picture rate: a leap, a wave and a wait are the same at 30, 60 and 120 pictures a second. That is the movement a screen of 120 pictures a second shows today.
- At a rate that does not divide into the steps, such as 37, he is at most one step early or late.

Commit `7aacca36ba6e574d79a552f97710438f7085dda1`.

## 0.11.0

No look changes. The first part of the shared animals (A1, [`docs/progress/A1.md`](docs/progress/A1.md)); a game takes it as [`docs/how-to.md`](docs/how-to.md) says.

- `creatures/rig.js`: an animal of one skinned mesh from its parts, with its ink line. A game may give its own way of going over (`goOver`) and lay something over the numbers of a pose (`overlay`). A shape may bring its own bones for each vertex.
- `creatures/motion.js`, `gait.js`, `four-legs.js`, `shapes.js`: easing sums, feet that stay where they stand, legs with a paw of their own, banded bodies, eyes and limbs.
- A shape of `look/geo.js` keeps what it was made from in `userData.made`. Nothing is drawn from it.
- `npm run compare` draws the guests of the games that have them.

Commit `acab76e270ac50a78de79eb8fd6d38fe0be3ee2d`.

## 0.10.0

**Looks, only where a game asks for it.** Nothing is different until a game gives `fresh: true` or calls `setPlace` (R3, [`docs/how-to.md`](docs/how-to.md), "A game lets its board stand out").

- `createEngine({ fresh: true })`: the turn into shade and the side in the shade keep the figure's own colour, ink lines take the hue of their figure, and figures keep their line on Battery saver.
- `engine.setPlace(place)`: a darker, thicker line on a light floor or a cream edge on a dark one, a mist over the scenery round the board, and the place's own light from below (`look/place.js`). A mesh with `userData.edge = false` gets no cream edge.
- `look/materials.js`: `withMist(material)` lets a game's own material of the scenery take the mist. The mist is now round at its corners. `installFreshShade()` for a screen that draws before there is a board.
- `npm run clarity`: the edge and stand-out sums of the clarity audit for one level of each place, before and after; red when one drops more than 5 points.

This version comes after 0.9.0, so a game that takes it takes Pip's new face too.

Commit `42faa1d4928fafa0d345d09e6cfae1329e4afe3e`.

## 0.9.0

**Looks.** Pip has a new face and a rounder shape, in every game that takes this version.

- His brows, blush, mouth and the strokes of his shut and glad eyes are painted by a material of his own (`fox/face-paint.js`). His open eyes are the shapes they were, only rounder. The domes over his eyes and the balls on his cheeks are gone; his ears have cream inside.
- `skin.material` of Pip is a list of two now: who swaps or clones it has to know. A tool that reads his shapes without his materials sees no brows, mouth or blush.
- He breathes so that one can see it, and his waiting is made of more small things. `poke(on)` answers a finger, three ways in turn; `hush(on)` keeps him from starting something while the child holds a piece. A game that calls neither behaves as before, apart from his look.
- In calm motion he now breathes, blinks and answers a tap with his face. Before, he stood stock still.
- His wave is larger.
- On a way (`travel`) no fidget runs while he climbs, leaps or sleeps. One that did showed all at once when he was back, as a jump of his legs.
- `ui/pip-face/pip-face.js`: the flat Pip for a button or an icon, the same fox. A game takes it in place of its own drawing.
- Triangles of Pip with his ink line: 10,632 to 25,776 in "high", 6,320 to 12,572 in "balanced", 2,660 to 2,444 in "saver". One more draw call.
- The device page has two lines for his face.
- `npm run roll-out` leaves a game with `onlyNamed` in `tools/games.json` alone unless it is named.

Commit `349805f6b3cce7b14168b34cee343b73dc25ba1d`.

## 0.8.0

No look changes: nothing is different until a game asks for it.

- `feel/`: how a game answers (GF1 to GF4, [`docs/game-feel.md`](docs/game-feel.md), [`docs/how-to.md`](docs/how-to.md)). `party.js` holds the card until the party is over, `burst.js` throws stars, leaves or drops from a place, `camera.js` leans in and glides, `hurry.js` lets what still moves go by in under half a second and keeps the fingers that wait, `touch.js` draws a ring under a finger and paces a tick, `passage.js` carries a game to the next level behind a wave. `touch.css` and `passage.css` go with them.
- `ui/board-buttons/`: `createBoardButtons` takes `hurry`, called when a press has to wait, so that a button hurries the board as a finger does. Without it nothing changes.

Commit `0625b61eceffe343c04541711e718847b32122d1`.

## 0.7.1

No look changes in the games that had the shared Pip. Pip's Burrow takes him with this version, and there his belly, scarf and pointing change.

- `fox/travel.js` and `fox/travel-moves.js`: Pip on a way through tunnels and ladders. He trots, ducks under a roof, leaps in at a mouth, looks round a corner, climbs and goes to bed. A game gives `createPip({ travel: TRAVEL })` and places him with `act(how, k, pose)`. With `sits` he points as a fox that has spotted something.
- `act` takes any `how` of `travel.js` and a third argument.

Commit `ade23941096ab3110fb9002b49db9b2a6f2a2723`.

## 0.7.0

No look changes: nothing is different until a game asks for it.

- `look/Engine.js` takes `pace` (IM4, [`docs/improvements.md`](docs/improvements.md)). With `'auto'` a slow device first gets 30 even pictures a second at full sharpness, then softer ones, and only then loses its shadows; `'steady'` is at 30 from the first picture. The game hands `engine.beat` to its loop ([`docs/how-to.md`](docs/how-to.md)).
- `look/pace.js`: `frame` takes `beat`, and leaves out the moving pictures that come before it. `look/steady.js` is new.

Commit `95b83993a22e3d054ff4f9455f2ea95b1cdc2172`.

## 0.6.2

No look changes, and nothing sounds different.

Commit `7b8d8bc0bd53191f61c4a53ab00e300e261ec3e2`.

- `MusicEngine` takes `beside`, the themes whose built notes are held with those of the theme that plays, and calls `everyStep` on a class that extends it.
- `openBar`, `fold`, `octaveFor` and `HALF` of `audio/music/song.js` are exported, for a game with an arrangement of its own; `phraseAt` takes `count` and `after`, for tunes that take turns.
- `bodyGain` and `thump` take a game's own wood as well as the name of one.
- `compare:sound` plays what a game adds in its `tools/compare-sound.js`.

## 0.6.1

No look changes. Both are there for a game to take up.

Commit `ce566e8c97266ba58ccef9f60fc260653a250631`.

- `look/watch-shaders.js`: a shader that is refused gets one more try with a comment added, as Safari now and then refuses a sound one. Only a second refusal is told. A game that takes `look/Engine.js` or `watchShaders` has this by taking the version.
- `look/Engine.js`: `engine.compile(part)` makes the programs of everything in the scene ahead, hidden things too (IM2, [`docs/how-to.md`](docs/how-to.md)). A game calls it from its warm-up.

## 0.6.0 (looks)

Along the edge of a shadow a few pixels change; nothing else does. Nothing for a game to do but take the version.

- `look/shadow.js`: the board reads the shadow map in four fixed places instead of five that turn from pixel to pixel (IM3, [`docs/improvements.md`](docs/improvements.md)). Same soft edge, no grain, a cheaper frame. `look/Engine.js` puts it in when it is imported.

## 0.5.0

No look changes, and nothing sounds different.

- `audio/`: a theme without a written tune (`song`) has its music made up as it goes (`music/generate.js`), with what the theme says to make it from. A written tune plays as before.
- `audio/effects.js`: a sound may have a `call`, a voice of its own for who `detail` names. It is left out when another call came within a quarter of a second; `effectPlan(..., { call: false })` leaves it out too.
- `createSound` takes `pipWait`, the longest Pip waits for an effect that tells something (2.5 s as before).

## 0.4.1

Commit `5ac0738dfced4b9a2db693195278b7ce31d24bc7`.

No look changes, and nothing moves differently.

- `fox/swim.js`: Pip swims. With `createPip({ swim: SWIM })` he cheers under water by swimming a round, and with something round his head (`setGuard`) he only bobs when he hops. Without it everything is as before.
- `npm run compare` also draws a Pip that knows the water under it, and with the water on its way.

## 0.4.0

Commit `99e02969a3204a5d8591c6d120f54be7539c2292`.

No look changes. A game that takes the engine's `materials.js` draws the same; the rest is new and for a game to take up ([`docs/how-to.md`](docs/how-to.md), "A game takes its board from the engine").

- `look/`: the board itself. `Engine.js` (renderer, scene, camera, `rest` and `close`), `lights.js`, `tone.js`, `quality.js` (with a sharpness factor, 1 for now), `warm.js`, `watch-shaders.js` and `pace.js`.
- One material for each kind of mesh, only for the draw (`kinds.js`): Three.js no longer works out the program again several times a picture. No mesh changes and no draw order changes.
- The toon light no longer replaces `RE_IndirectSpecular`, so it does not hang on Three.js' arguments there.
- `materials.js`: `soft('tin')` and `soft('brass')`, and `sceneryMaterial` with `setMist` for a "quiet picture", at 0.
- `shadow.js`: the one place where the sun's shadow lookup can be replaced. Nothing calls it yet.

## 0.3.2

Commit `b64b3061239f4afa48e60e8555f7683173ae20de`.

No look changes, and nothing sounds different.

- `ui/board-buttons/`: a button no longer lies over its neighbour or off the window. Where places lie closer than 48 px it shrinks, to no less than 24 px (the smallest target WCAG 2.2 allows).

## 0.3.1

Commit `4ec728d04c4507f41caf5dae3d13c77564910d74`.

No look changes, and nothing sounds different.

- `audio/read-aloud.js`: `speak` of `createReader` takes `onEnd` and `onUnavailable` and says whether the line was taken, so a game with its own music can use the reader.
- `generateImpulse` gives the room as `createReverb` plays it, with the two ears alike in part; what is heard is as before.
- `RESYNC_AFTER_S` (sequencer), `contourSemitones` (Pip's voice) and `LineReader` are exported, for the checks a game keeps on them.

## 0.3.0

Commit `ca8a3c6a10be860a91b27063663ee64af24c0895`.

No look changes, and nothing sounds different.

- `audio/`: the sound of the games. `createSound` (music, effects, Pip's voice, taking turns, sleeping and waking, `close()`), the music engine with its instruments, the effects player, the mixer and `createReader` for reading aloud. A game brings its own tunes and effects ([`docs/how-to.md`](docs/how-to.md), "A game takes the sound").
- `npm run compare:sound` compares what two checkouts of a game let you hear.

## 0.2.1

Commit `a5c045e5e2daa5216a9c1035d9faeed702805c63`.

No look changes.

- `ui/board-buttons/`: the buttons are in a named region instead of a group, so that none of them stands outside every landmark.

## 0.2.0

Commit `8469f691d0ffa2edece7979b2498875de6679e5a`.

No look changes: nothing is visible until somebody uses a key or a switch.

- `ui/board-buttons/`: real, named, see-through buttons over a board, for switches, VoiceOver and Tab. `board-buttons.css` comes with it ([`docs/how-to.md`](docs/how-to.md), "A game puts buttons over its board").

## 0.1.0

Commit `17ad803aff5afbcbd3e15b42ddffcbca3337f37d`.

The first version. No look changes.

- `look/`: shapes built by code (`geo.js`), toon light and ink line (`materials.js`), the ink colour.
- `fox/`: Pip, with what a game has him wear as `extras`, and `turnsTo`.
- The tool that makes his skin, a gallery page, `compare`, `try` and `roll-out`.
