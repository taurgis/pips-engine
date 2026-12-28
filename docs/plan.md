# Pip's engine: plan

Written 2026-12-26 from the newest `main` of the five finished 3D games, Pocket Forts, and `develop` of Sunfair.
Measured, unless it says "expected". This is the copy that counts: later changes to the plan are made here.
**What is still double since then, and the packages for it, ready to build: [`sharing.md`](sharing.md), 2026-12-28.** Section 1 below is how it was before the first package.

## 1. What is there now

Lines of code in the five 3D games (Burrow, Fireflies, Penguins, Starfish, Wind-Ups), without levels, and how many of them
are the same as in the most common version of that file (only files that at least three games have at the same path):

| Part | Lines, five games together | The same |
| --- | --- | --- |
| Settings, prompts, languages | 15,200 | 98% |
| `src/platform` (saves, install, updates, crash reports, back button) | 5,100 | 96% |
| `src/render/engine` (renderer, light, material, quality) | 4,700 | 94% |
| `src/audio/music` | 10,600 | 93% |
| `src/render/pip` | 12,900 | 86% |
| Other sound | 7,300 | 77% |
| `src/ui/base` | 9,400 | 76% |
| `src/app` | 9,100 | 60% |
| `render/stage` (start screen) | 9,500 | 11% |
| `render/places` (backgrounds of levels) | 18,500 | 6% |
| `render/figures` (what is played with) | 12,400 | 4% |
| `src/input` | 1,000 | 4% |

So about 80,000 of 182,000 lines in `src` are copies. Levels, rules, backgrounds and game pieces are really a game's own.

**Pip.** Fireflies, Penguins and Wind-Ups have the same fox to the letter, but for: the key of Wind-Ups (`extras.js`), its
`turnsTo`, and where the ink colour is imported from. Starfish adds `fox/swim.js`, a helmet and a cheer under water, and lacks the newer joy hop
(`hopping`, `landing`) that the others got; under water it does not need it. **Burrow is a branch of its own**: 276 lines of `moves.js`
for travelling through the hill, and it lacks what the others got on 24 and 25 December (white belly fur, no bare patch between his hind legs, legs
that never stretch over 1.1, the shoulder blade, the steps, `docs/research/fox-motion.md`). Burrow's Pip still points and cheers
sitting up like a person, the others on four legs. It also still carries the figure before the fox
(`Fox.js`, `pipModel.js`), reached only from its tests: check before removing.
(Corrected in P3, 2026-12-27: by then Burrow had the newer legs, shoulder blade, steps and cheer already. It differed in the white belly, the scarf,
the coarser Pip on Battery saver and how he pointed. `Fox.js` and `pipModel.js` are gone.)
Forts had a flat drawing of Pip (since 2026-12-28 it shows the fox of the engine, see section 5). Sunfair bakes him to pixels from its own copy (`art/models/pip/`, 70 to 97% alike).

**Other animals.** Burrow and Penguins `guests/rig.js` and Starfish `animals/rig.js` are three versions of one idea: parts glued into one skinned
mesh, an ink line, bones placed from the moment alone. Different for a reason: Burrow backs out of its hole, Penguins has `where()`, Starfish has chains, the porthole `fit` and
the water. The animals themselves are each a game's own. A hedgehog (Fireflies, Burrow), a penguin (Penguins, Starfish, Sunfair) and an otter (Burrow,
Starfish) exist more than once, each with its own look. Section 5b says what happens to them.
Forts draws hundreds of figures at once with its own batches and levels of detail. Its shapes helper (`animal-geo.js`) is the parent of `engine/geo.js`.

**Backgrounds.** Every game has `places/kit.js` with "a place is a recipe", but the kits build different things (a mat, a clearing, floes, a wall, a hill).
Really the same: the painter of far land (`land/paint.js`: `soup`, `dome`, `spike`, `post`, `rise`, ...; Fireflies = Starfish, Wind-Ups an older copy), the random numbers,
glueing, freeing, making in steps, warming up, the timeline and the guard. Redrawn in every game: disc, patch, stone, tuft, blade, stick, tree, cloud, lamp.

## 2. How the games get it

A repository of its own, `taurgis/pips-engine`, public, MIT. A game takes it as an **npm package straight from GitHub, pinned to a commit**:
`"pips-engine": "github:taurgis/pips-engine#<full commit>"`. The version of that commit is in the engine's `package.json`, and `CHANGELOG.md` names the commit of each version.
A tag is only a convenience for people: nothing waits for one. Vite builds the engine into the game, so playing offline does not change.

| | npm from GitHub | Git submodule | Copies with a script |
| --- | --- | --- | --- |
| `npm ci` on GitHub and in a cloud session | works as is | every workflow and clone needs an extra step | works |
| A game can drift | no, it is not in the game's tree | only by a commit in the submodule | yes, unless a test guards it |
| Which version a game has | readable in `package.json` | a commit hash | in a note |
| Try an unpublished change | `npm i ../pips-engine/pips-engine-x.tgz` | edit in place | copy |

A submodule is not wrong, only more to go wrong: there are open reports that cloud sessions do not fetch submodules (found by search, page not readable, so not checked).
One monorepo was dropped: the address of each game and its saves hang on its own repository's Pages.

**Tried 2026-12-26** (a throwaway proof): the fox, `geo.js` and `materials.js` moved to a package and used by Fireflies and Wind-Ups.
- 120 pictures per game (3 qualities, 10 poses, 4 moments, 300x300, SwiftShader): **0 differ** from before.
- About 3,470 lines leave each game. Fireflies' bundle grows by 1.3 kB of 1.4 MB.
- Lint, build, compatibility lint for iOS 15: green. Tests: Fireflies 904 of 907, Wind-Ups 1174 of 1176. What failed: the fox test that needs `tools/pip-fox` (moves to the engine), the
  test of import rules (has to allow `pips-engine/`), and one that measures time and ran beside other work ("help takes less than 100 ms", 177 ms).
- Not green yet: licences (the engine must be named in `THIRD_PARTY_NOTICES.txt`), dead code (same `tools/pip-fox` import), types in Wind-Ups (see traps).
- Installing a package from GitHub was tried with npm 10 and npm 12 in a cloud session. Not tried: GitHub Actions, a real iPad.

## 3. What goes in, and what stays

```
pips-engine/
  src/look/       geo, materials (toon, ink), ink colour, lights, tone, quality, warm, Engine, watch-shaders
  src/fox/        Pip: figure, poses, moods, moves, steps, springs, swim, travel
  src/creatures/  rig (skin, bones, ink line, going over), four-legs, motion sums (ease, arch, blink, breathe), shapes (eyes, limb, spine)
  src/creatures/animals/  whole animals to pick from (5b), and extras/ such as a nightcap
  src/world/      paint and things (far land), shapes, random, place (steps, free, light), timeline, guard, waiting, prepare; later clouds, birds, butterflies, fish
  src/audio/      music engine, mixer, Pip's voice, reading aloud, speech bus
  src/ui/         base, settings, prompts          src/i18n/
  src/platform/   saves, install, updates, crash reports, back button, play limits        src/app/ loop, play time, recovery
  tools/          pip-fox, licences, compat lint, lint rules, privacy plugin, type check, try-games, compare, gallery page
```

**Stays in a game:** rules, levels, solver, `contracts.js`, board and pieces, places and rooms (the recipes and the kit), animals only it has, tunes and themes, effects, its texts, colours,
logo and icon, how a finger plays (`src/input`).

Rules of the engine:
1. The engine never names a game. What differs is an argument (`extras`, `floor`, `chin`, `side`, a palette, a save key), never `if (game === ...)`.
2. Something moves in when two games use it, not before. A game may always keep its own.
   A whole animal may come earlier: it needs one finished game, the common shape and its own tests (5b).
3. **Moving in changes no pixel.** Compare before and after. A change of look is a version of its own, shown to the owner first, with "looks" on top in the changelog.
4. No `localStorage` outside the store, no DOM in what has none now, no `Math.random()` in creatures, fox and world.
5. Colour is never the only signal. In calm mode idle movement drops to about nothing. Never more than 3 flashes a second, and no strong pattern that repeats over more
   than a fifth of the screen. When a look changes: aim at 3:1 between a figure and what is behind it, also in grey.
6. The hard rules of the games hold: iOS 15, no requests to other servers, files under 400 lines, public repository without names or links to conversations.

## 4. How a change reaches every game

1. Change it in the engine, on a branch. `npm run verify` and the gallery page show it.
2. `npm run try -- all` (made in E0): packs the branch, installs it in a fresh clone of every game that uses the engine, runs that game's `verify`, and compares pictures.
3. Pull request to the engine's `main`, with a new version: `v0.x.0` when a game has to do something or a look changes, `v0.x.y` when not.
4. `npm run roll-out` makes the branch with the new commit in each game. One pull request per game, which its own checks and deploy handle as always.
   A game that must wait stays on its version. **One game goes first**: look at it live, then the others.
The engine itself was pushed straight to `main` until v0.1.0. From then on by pull request.

## 5. Packages

Each is one thread, small enough to review. **P** gives pictures before and after.

| Id | What | Repos | After | Look changes |
| --- | --- | --- | --- | --- |
| **E0** | The repository: package, types, tests, lint, licences, CI, CLAUDE.md, how-to, gallery page on Pages, `try` and `roll-out`. `look/geo`, `look/materials`, `fox/` of Fireflies with `extras` and `turnsTo`, `tools/pip-fox` and the fox tests. Starts from the proof. Version v0.1.0 | engine | repo | no |
| **EN1** | **Done 2026-12-26** ([`progress/EN1.md`](progress/EN1.md)). Tests that draw: gallery in Chromium and WebKit, a shader that fails is red, `compare` with boards and counts ([`research/technique.md`](research/technique.md)) | engine | E0 | no |
| **P1** | Fireflies, Penguins and Wind-Ups use Pip from the engine. `createFigure` returns `skin` since v0.1.0. **P** | 3 games | E0 | no |
| **P2** | **Done 2026-12-26** ([`progress/P2.md`](progress/P2.md)). Swimming and the room for the helmet join the fox; the helmet stays in Starfish. **P** | engine, Starfish | P1 | no |
| **P3** | **Done 2026-12-27** ([`progress/P3.md`](progress/P3.md)). Pip's ways through the hill join the fox (`travel`). Burrow's Pip gets the newer belly and scarf, and points as a fox; its legs and steps were the newer ones already. `npm run clip` green, limits untouched. **P** | engine, Burrow | P2 | **yes, Burrow's Pip catches up** |
| **A1** | **Engine part done 2026-12-27** ([`progress/A1.md`](progress/A1.md)); Penguins and Burrow took it the same day. `creatures/`: one rig, four legs, motion sums, shapes. Penguins and Burrow guests use it. Leaves room for faces, one skin and loose parts ([`animals.md`](animals.md)). **P** | engine, 2 games | P3 | no |
| **A2** | Chains, `fit` and the water as options of the rig; Starfish animals use it. **P** | engine, Starfish | A1 | no |
| **A3** | **Engine part done 2026-12-27** ([`progress/A3.md`](progress/A3.md)); Burrow took the hedgehog the same day. Whole animals to pick from, the hedgehog first and alone, as the owner chose (5b). `createAnimals`, the hedgehog, its nightcap and bedtime face, a gallery section. **P** | engine, Burrow | A1 | no |
| **A4** | **Done 2026-12-27.** Fireflies' sleeping hedgehog becomes the hedgehog of the engine, with nightcap; the nest stays in Fireflies (5b). **P** | engine, Fireflies | A3 | **yes, chosen by the owner on 2026-12-26** |
| **L1** | **Engine part done 2026-12-26** ([`progress/L1.md`](progress/L1.md)); the games take it next. Engine, lights, tone, quality, warm, shader watch, `close()`, `sceneryMaterial`. Wind-Ups keeps its own tone curve and floor through arguments. With EN2 and EN3. **P** | engine, 5 games | P1, EN1 | no |
| **B1** | **Done 2026-12-28** ([`progress/B1.md`](progress/B1.md)). `world/paint` and `world/things`: far land, its things (tree, reed, fir, house, coral, ...) as one table. Fireflies, Starfish, Wind-Ups. **P** | engine, 3 games | L1 | no |
| **B2** | **Done 2026-12-28** ([`progress/B2.md`](progress/B2.md)). `world/place`: steps, freeing, light of a place, random; timeline, guard, waiting, prepare. The kits become shorter, the recipes stay. Sway and contact shadow stay in the one game that has each. **P** | engine, 5 games | B1 | no |
| **EN4** | Scenery that stands still is drawn once and kept. **Not now:** on the old iPad it gave no more than IM3 alone ([`research/technique.md`](research/technique.md)) | engine, Burrow | a trial there | no |
| **B3** | What lives in a background: clouds, birds, butterflies, fish. First a list with pictures (B3a); the owner chooses what may go to another game (B3b). Worked out in [`sharing.md`](sharing.md) | engine | B2 | choice |
| **S1** | Music engine, mixer, voice, reading aloud behind an interface, `close()`. Compare the rendered sound, not only the code. Forts too. What Sunfair adds to its music engine is taken as arguments from the start (5a) | engine, 6 games | E0 | no |
| **U1** | **Done 2026-12-28** ([`progress/U1.md`](progress/U1.md)). Base, settings, prompts, languages | engine, 5 games | S1 | no |
| **T1** | Licences, compat lint, lint rules, privacy plugin, type check; the workflow as a shared one. **Engine part in 0.22.0 and 0.23.0** ([`progress/T1.md`](progress/T1.md)); the games take it next | engine, 5 games | U1 | no |
| **T2, W1** | The test kit; the page for old browsers, the install window and the pictures of a game. [`sharing.md`](sharing.md) | engine, 5 games, then Sunfair | T1 | no |
| **D1** | Platform and app parts, with the web/app seam (tried 2026-12-28). No save is touched. [`sharing.md`](sharing.md) | engine, 5 games, then Sunfair | T2, W1 | no |
| **D2** | The save, alone: every key and every byte of an old save stays valid, tested with a save of each game. Written and tried in [`reference/store/`](reference/store/) | engine, 5 games, then Sunfair | D1 | no |
| **D3** | What is around the save: state, two tabs, the journey, the menus. [`sharing.md`](sharing.md) | engine, 5 games, then Sunfair | D2 | no |
| **H1, H2, G1** | The start screen and the style sheets, the screen of a level, the picture behind Pip. [`sharing.md`](sharing.md) | engine, 5 games, then Sunfair (not G1) | T1 | no; H1b afterwards **yes** |

P1, P2, P3 come first, one after another: all touch `src/fox`. After P1, L1 and S1 may run beside them. In one game repository only one engine package at a time.

**Forts** takes S1, then the parts of U1 and D1 that are the same (FO1 in [`sharing.md`](sharing.md)). Its troops stay its own. Its flat Pip was to stay too; since 2026-12-28 it shows
the fox of the engine as well: alive where the battle stands still, and as pictures drawn ahead from the same fox during a battle (`npm run pip` in Forts, after a
version that changes Pip).
**Sunfair** moves over too, in steps of its own: section 5a.
**A new game** starts from the engine instead of from a copy of the last game.

**Improvements** (shading, reflections, animation, speed, sturdiness, devices, accessibility, the Android and iPhone app) are looked into
separately since 2026-12-26. They come in as versions of their own, after the part they change has moved: first move without a changed pixel, then improve once for
all games. Findings for the fox may land after P3, for light and quality after L1, for saves and offline in an app after D1. What the app needs is in
"Room for an app" below; read the newest findings about it before S1, L1 and D1 start.
What was found for shading, reflections, movement, speed and sturdiness, with packages IM1 to IM9, is in [`improvements.md`](improvements.md).
How the games answer a finger, win and go on, with packages GF1 to GF6 (`src/feel/`, new code, so after no move but B2 and A1 for a part), is in [`game-feel.md`](game-feel.md).
What was found for faces, shapes and movement of Pip and the animals, with packages AN1 to AN6, is in [`animals.md`](animals.md). Its list of what the rig has to leave room for counts for A1, A2 and A3 in any case.
What was found for speed, memory, tests and Three.js, with **the budget of the old iPad** and packages EN1 to EN5, is in [`research/technique.md`](research/technique.md). They change no look.
**EN1 (tests that draw, and pictures of boards) comes before L1.** EN2 and EN3 are part of L1, EN4 is put aside until a trial on the iPad, EN5 goes along with A1 and A3. Read its section 1 before proposing anything that works out light or shadow over the whole screen.
What was found for colour, light, places, maps and how alike the games look, with packages LK1 to LK7, is in [`research/visual.md`](research/visual.md).
**One order for all of these reviews, with their clashes solved, is in section 5c.**
What the moves have to leave room for, each at its old value, so that no pixel changes yet:
- **L1:** the tone curve is an argument of each game, never one for all: Wind-Ups' curve hides the free places on Penguins' ice. The shadow lookup sits in one spot that can be replaced (IM3).
  A quality preset holds a sharpness factor, 1 for now (IM4). `plainMaterial` gives one material for each kind of mesh, and the toon light no longer replaces `RE_IndirectSpecular`, or Three.js 0.188 breaks it (EN2). `finish` on a material, with Wind-Ups' tin and brass (IM7). `warm` can be told what comes first and can go on after Play (IM2). The number of
  lights is constant. Burrow gets `watch-shaders`, which it lacks.
- **B2:** Burrow draws its big background last instead of first. The picture must stay the same; look at everything see-through.
- **A1:** easing sums in one version, but equal to what each game has. Fixed steps for the springs change the leap, so they wait for IM6. _IM6 is built (0.12.0): a game asks for it with `steady: true`._
  A part keeps its drawing beside its triangles, faces are numbers in the pose, and there is one place after the pose where springs can be laid over it ([`animals.md`](animals.md)).

IM1 can start now, beside anything: it touches no game. After L1 come IM2, IM3 and IM5, three versions of the engine and one roll-out, so that a game gets one pull request and not three. **IM4 is next**, before anything that makes the picture heavier. IM7 and IM8 follow: the owner chose them on 2026-12-26.
IM8 is off in "saver", on iPadOS 15 and older until its real cost there is known, and in the quiet picture of AX6. IM4 has its numbers since the second measurement on the old iPad: a steady 30 at full sharpness there ([`improvements.md`](improvements.md)). The owner feels it on that iPad before it goes live.

**Accessibility** (audit of 2026-12-26, its own plan with packages AX1 to AX8; it lands here as `docs/accessibility.md`). No figure in any game relies on colour alone, so moving
them unchanged is safe. What touches the engine:
- **AX3, the board as buttons:** `src/ui/board-buttons/`, real, named, see-through buttons over the board for switches, VoiceOver and Tab. New code, so it need not wait for U1: the focus
  ring and the texts are arguments. Needs v0.1.0. Engine and Burrow may run beside P1, Starfish after P2, Wind-Ups, Penguins and Fireflies after P1; Burrow has to be done before P3 starts there.
- **AX5, figures that stand out:** Penguins' blue earmuffs, Burrow's mole and otter against the tunnel. Versions with a changed look, after P3, A1 and L1. What is a game's own (the wall
  of a tunnel, a hat) is changed in the game.
- **AX6, "Quiet picture":** L1 makes `sceneryMaterial` beside `plainMaterial`, with one uniform that mixes the paint towards its mean, at 0. B2 lets places use it, figures never. The switch
  itself comes after B2. At 0 the pictures must be the same as before; count what the extra shader costs on starting up.
- **AX8, checks:** axe, smallest letter and target, Tab and Enter through a level, the colour check of Forts, flashes. They join `tools/` with T1, or earlier if AX3 needs one.

**Room for an app** ([`research/app-stores.md`](research/app-stores.md); tried on 2026-12-26 with the six finished games, unchanged, in one app).
The owner chose an app for each game, so a shared start screen is not needed. Each game stays a web build; an Android and iPhone app would hold those builds and open them in a WebView.
- *One seam, chosen at build time.* What differs between web and app sits behind small modules: service worker, install, crash reports, saving, reading aloud, vibration, links to
  outside, back button. Proposed: an export condition of the package (`resolve.conditions` in Vite), with web as the default, so `node --test` and today's builds
  notice nothing. Tried on 2026-12-28 and it works; how, and what else such a build needs, is under D1 in [`sharing.md`](sharing.md). The app variant has no service worker, install page, crash reports or support link **in the bundle**, not only hidden. (D1; E0 only keeps the name `app` free.)
- *Saves stay synchronous for the game.* The app fills the store from its own native copy before the game boots, and writes to both. So `loadStore()` need not become async.
  Keys stay per game: on the web the games share one origin. (D1)
- *Reading aloud behind an interface.* Android's WebView has no `speechSynthesis`; a native voice must be able to take its place. In all six games only `audio/read-aloud.js` touches it. (S1)
- *Leaving a game.* `close()` on the sound stops everything and closes its context (S1); `close()` on the renderer also gives back the WebGL context, which `renderer.dispose()`
  alone does not promise (L1). In the trial each game was a page of its own: opening all six twice in one go worked.
- *Paths and secure contexts.* Everything relative (`base: './'`, already so in all six). Both shells of the trial count as a secure context.
- *No worker in the app.* Android's WebView offers service workers, the iPhone's does not. The app needs none: every file is in it. (D1)
- *Too old a device.* The page "your browser needs an update" needs a text for the app: update Android System WebView. (D1)

## 5a. Sunfair, step by step

Since 2026-12-26 the owner allows this, also as larger work. It holds for the engine only: no new attractions, parks or packages of Sunfair's own plan.
**Since 2026-12-28 Sunfair takes part in everything that is shared through the engine**, also asked by the owner. What it takes of each package, and what stays its own and why: [`sharing.md`](sharing.md), section 6.
State on 2026-12-28: SF1, SF3a, SF3b, SF4a and SF4b are in ([`progress/SF4b.md`](progress/SF4b.md)). SF2 can be built (T1 is in), SF5 to SF10 each wait for their package.
Compared with `develop` at fbed489: about 11,000 of its 78,000 lines (`src`, `tools`, Pip's model) also stand in another Pip game. The park, the day, the rides, its shaders and its animals are its own.

| Step | What | After | Look changes |
| --- | --- | --- | --- |
| **SF1** | Pip's skin, bones, joints and head for the bake. His poses in the park, the flag and his eight parts for the ride stay in Sunfair | P1 | **yes, a little** |
| **SF2** | `licences`, `compat-lint`, `typecheck` (97 to 100% alike) | T1 | no |
| **SF3a** | Sound that is the same: sequencer, theory, reverb, partials, express, voices, song, mixer, Pip's voice, reading aloud, speech bus | S1 | no |
| **SF3b** | Music engine, bank, instruments, lines. S1 takes the feast (`dress`), more instruments (`instruments`), the voices of rides and the show tune (`levelOf`, `startBar`, `_sample` in a class on top) and a park arranged its own way (`arrange`, `ranges`). Not taken: a second tune to a theme, and the park round you; those are tried first and otherwise stay ([`progress/S1.md`](progress/S1.md)) | SF3a | no |
| **SF4a** | `ui/base`, `ui/prompts`, `i18n` (92 to 100%) | U1 | no |
| **SF4b** | `ui/settings` (89%); its own switches and lines become arguments | SF4a | no |
| **SF6** | The test kit, the page for old browsers, the install window | T2, W1 | no |
| **SF5** | Platform and app parts: updates, install, back button, crash reports, play limits, `loop`, `guard`, `recovery`, `pace` | D1 | no |
| **SF7** | The save, alone: the shared store with arguments of Sunfair's own. What a save holds stays Sunfair's, and every old save stays valid; tried, not a byte differs | D2 | no |
| **SF8** | State, two tabs, what lies over a game (`around`) | D3 | no |
| **SF9** | The top row, the common words and style rules of the start screen and the settings | H1 | no |
| **SF10** | Words of the play screen, if there are any left to share | H2 | no |

**Order.** SF1, SF3a, SF3b, SF4a, SF4b, SF2, SF6, SF5, SF7, SF8, SF9, SF10, each as soon as its engine package is done in the puzzle games: Sunfair is the last to take a package, never the first. One at a time.
**Not for Sunfair:** P2, P3, A1 to A4, L1, B1, B2, G1, the shared map, and AX3 as it is. It draws baked pixels with its own WebGL2; its animals are models for the bake. Its poses may come to the engine if a second game wants them.
If B3 finds something for it (how a bird or a butterfly moves), only the sums, as numbers.

**Tried 2026-12-26** in a throwaway copy, SF1 with the prototype package: the seven files of `art/models/pip/fox/` and `geo.js`, `materials.js` go; in come one file of some 10 lines and small changes in `pip.js` and `poses.js`.
- `pip` and `pip-low` bake in 6 s; the tests of Pip, bake, pack, lanterns and riding along are green (82), type check, lint and build too. Not run: `clip`, `e2e`, the rest of the tests, the real game on a screen.
- 249 of his 252 pictures differ. In the 14 laid side by side it is a thicker scarf and more white on chest and belly, what the other games got on 24 and 25 December; poses and size look the same.
- `tall` in `pip.json` stays 3.81. His shapes for the ride grow from 666 to 731 kB before packing: look at the budget of the set `pip`.

**How not to be in the way.** Others push to `develop` all day.
1. One step is one push, made in one go: fetch, change, `npm run quick`, `npm run verify`, fetch and rebase, `npm run quick`, push to `develop`. Do not keep a branch open for days.
2. **Leave the old path.** A file that moves to the engine becomes one line, `export * from 'pips-engine/...'`, so that work in progress elsewhere still finds it. The old paths go in a last push, when no open work uses them.
   Types do not come through `export *` from plain JS (section 6): name the exports if the type check asks for it.
3. Before a step, look at the last commits and the open branches of the files it touches. Somebody busy in them: take another step first.
4. A conflict: keep what is on `develop`, see what changed there, and bring that to the engine or make it an argument. Never put the engine's version over it.
5. With the first step, `CLAUDE.md` and `docs/architecture.md` section 9 of Sunfair say which files come from the engine and that a change to them is made there.

**Rules for the engine that follow from it.**
- `src/audio`, `src/ui`, `src/i18n` and `src/platform` import no Three.js, not even through another file, with a test. Nothing in Sunfair's `src/` may; only `art/` and `tools/` do, where it is a dev dependency.
- `createFigure` also returns `skin`, so that the bake finds the mesh without searching (now it is found by its name `pip`). The bake asks for the size `high` and skips the ink line.
- Sunfair's download is nearly full (9.77 of 10 MB by its own count on 25 December). A step may add a few kB, not more; say how many.
- `bake --check` counts with the shape of the model, not with its files. So it notices by itself when a new engine changes Pip, and `roll-out` has to run `npm run bake pip pip-low` for Sunfair and commit the pictures.
- Sunfair has no pull requests until it is finished: `roll-out` pushes there to `develop`, by the steps above.

## 5b. Whole animals

Added 2026-12-26.

**Chosen by the owner on 2026-12-26:** of the doubles only the hedgehog becomes one animal. So A3 moved the hedgehog; the other animals of Burrow stay there until a second game asks for one, and A5 (one penguin) is not built.

**What there is.** Burrow's ten that are played with (rabbit, mole, hedgehog, toad, otter, shelduck, bat, squirrel, mouse, badger) and three little ones already have one shape, `Kind` in `render/figures/kinds.js`:
joints, `neutral`, `parts(preset)`, `shape(s, pose, moment)`, `bend(rig, s)`. They import only `engine/geo`, `engine/materials` and `travel/gaits`. That is some 5,000 lines that a next game would otherwise copy.
Two draw calls each; 570 to 710 triangles in "saver", 1,000 to 1,260 in "balanced", up to 2,430 in "high" (six of them counted).

| Animal | Where | What happens |
| --- | --- | --- |
| Hedgehog | Burrow (four legs, walks, curls up, rolls), Fireflies (a lump in a nest that sits up), Sunfair, Forts | Burrow's is the one of the engine. Fireflies takes it (A4) |
| Penguin | Penguins (short flippers, hat and scarf), Starfish (slimmer, long flippers that beat under water), Sunfair | Nearly alike already. Both stay as they are: the owner chose so on 2026-12-26 |
| Otter | Burrow (a river otter), Starfish (a sea otter, on its back with a shell) | Two species. Both stay |
| Rabbit, mole, mouse, squirrel, owl | Burrow, Sunfair, some in Forts | One in the puzzle games, so nothing to choose there |

**Sunfair** keeps its visitors: they stand upright with a cap, and are drawn to be read as pixels. **Forts** keeps its troops: hundreds at once in its own batches, with a colour for each side.
**Starfish's animals** and the **guests** of Burrow and Penguins stay in their games on the rig of A1 and A2, until a second game asks for one. The toys of Wind-Ups are toys.

**How a game picks one.** It gives the animal itself, not its name, so that only what it uses is in its download:
```js
import { createAnimals } from 'pips-engine/creatures/animals.js';
import { hedgehog } from 'pips-engine/creatures/animals/hedgehog.js';
import { nightcap } from 'pips-engine/creatures/extras/nightcap.js';

const animals = createAnimals([{ kind: hedgehog, extras: [nightcap()] }], { preset });
animals.set(0, { x, y, z, turn, how: 'stand', k: 0 });
animals.update(dt, calm);
```
- The gallery has a page with every animal: its poses, sizes, triangles, in grey and in calm, and the import line to copy. A thread that starts a new game looks there first.
- Poses that every animal has: `stand`, `go`, `turn`, `leap`, `cheer`, and `sleep` with its eyes shut (Burrow's `nest` is close to it). A kind says which others it has (`curl`, `ball`, `climb`, ...). A game may give poses of its own as an argument.
- An extra (hat, nightcap, scarf) hangs on a joint, as the key of Wind-Ups does on Pip. Colours are an argument.
- What an animal does in a game, and where it goes, stays in the game.

**Why rule 2 has an exception.** A whole animal has a small, steady front, brings its tests along, and costs a game nothing when it is not imported (check that in A3 by building Fireflies with the engine). If it waited for a
second user, that user would have to dig it out of another game first, and would rather draw a new one: that is how the doubles came about. A lone animal still has to come from a finished game and be in the common shape. Nobody draws animals for the
engine that no game has.

**A3, done when**
1. `createAnimals`, the hedgehog, the four legs and pieces it is built from and the balls that measure it are in the engine; signs (`marks.js`), the ways through the hill, the little ones and the other animals stay in Burrow.
2. The hedgehog of the engine is Burrow's to the last number: shapes, bones in every pose, balls. _Done, [`progress/A3.md`](progress/A3.md)._
3. A gallery section with its poses, sizes, triangles, grey and calm, and the lines to take it. An animal that is not imported is not in a build.
4. `docs/how-to.md` says how to pick an animal and how to add one.

**A4, done when**
1. The hedgehog sleeps in the nest of today with the pink nightcap, breathes, and sits up with wide eyes when two lights are with it at once. Rules, levels, places and the size of the nest do not change (25 levels have one).
2. **Asleep and awake are told apart at least as well as now, small, from above and in grey.** Today's round face does that well. In the trial the pointed face came out narrower from above: make its head bigger in the nest, shut eyes that are clear lines, white round the wide ones.
   Pictures at the size of a phone, old beside new, go to the owner before the merge.
3. The budget test of the figures stays green, limits untouched.
4. Not beside another package in Fireflies: ask which one runs there.

**Later changes that meet this:** AX5 makes Burrow's mole and otter stand out from the tunnel. After A3 that is a change in the engine.

## 5c. After the five reviews: one list

On 2026-12-26 the games were looked at five times, each time with other eyes: how they look ([`research/visual.md`](research/visual.md), LK), Pip and the animals ([`animals.md`](animals.md), AN),
how they answer ([`game-feel.md`](game-feel.md), GF), what a child sees at once ([`research/clarity.md`](research/clarity.md), CL), and how the engine is built ([`research/technique.md`](research/technique.md), EN).
This puts them in one order. The reports say why and how; **where they differ, this section counts.**

**Chosen by the owner on 2026-12-26, from pictures and films: all of R1 to R9, in this order,** and GF5 at the pace in clash 6. What turns out different from those pictures is shown first.

**What all five say.** The puzzles and places are good. What a child looks at and touches is the weakest part: small, without a face, slow to answer, and no louder than its surroundings. None of it needs a heavier way of drawing.

| Step | What a child sees | Packages, together | Repos | After | Cost of a frame, in software |
| --- | --- | --- | --- | --- | --- |
| **R0** | Nothing; it runs lighter, and mistakes are found | EN1, then L1 with EN2 and EN3, then IM2, IM3, IM5 and IM4 | engine, 5 games | P1 | −7 to −15%; 4 ms on the old iPad, and an even pace there |
| **R1** | Penguins you can tell apart, near | CL1 | Penguins | P1 | +11% there, Penguins is the lightest game |
| **R2** | Fireflies that shine | LK1, with IM7's glass, the signs of AX5 | Fireflies | P1, L1 | +1% |
| **R3** | Everything on the board stands out, in fresher colours | CL2 with LK3, and CL3 with LK4, one version | engine, 5 games | R0 | 0 to +9%; on the old iPad a layer over the whole screen could not be measured |
| **R4** | Winning is a party, a touch is answered, no hard cuts | GF1 to GF4 | engine, 5 games; GF3 Forts too | L1; per game after AX3 | about nothing, 1 to 2 ms for 0.7 s between levels |
| **R5** | Pip laughs, doubts, blinks; the same Pip on the buttons | AN1, AN4, AN6, IM6 | engine, 5 games | P3 | +12% of a picture with only Pip and a floor |
| **R6** | The map is a walk through the real places. **Done 2026-12-28** ([`progress/R6.md`](progress/R6.md)): Burrow, Fireflies, Penguins and Starfish; the rooms of Wind-Ups are a house with a track, from the same pictures. The map itself is shared since 0.21.0 | LK2 | engine, 5 games; Burrow first | R5, U1 | none, about 250 KB a game |
| **R7** | Burrow's animals are of one piece, ears and tails sway on | AN2, AN3, AN5 | engine, Burrow, Penguins | A3 | +20% for four animals close up |
| **R8** | One family: buttons, titles, start screens; "Extra clear" as a choice | LK7 with CL5, CL4 instead of AX6 | engine, 5 games | R3, U1 | see CL4 |
| **R9** | Rounder and richer scenery, a sharper picture where a device can | LK5, LK6; GF6 in Forts at any time. EN4 only if a trial of Burrow on the old iPad gives 3 ms or more on top of IM3 | engine, 5 games | B2 | LK5 under 1 ms on the old iPad; LK6 never there |

**R9, LK6 is in 0.20.0** and LK5 is made where it shows and fits: Fireflies and Burrow ([`progress/R9.md`](progress/R9.md)).

**R7, the engine's part, is in 0.18.0** ([`progress/R7.md`](progress/R7.md)): the skin and the loose parts (AN2, AN3). Burrow takes it. AN5 (the penguins) is built in Penguins.

BD1 and BD2 (light tunnels, larger animals in Burrow) are being built already and belong at the top of this list. IM8 keeps its place after B2. CL7, the clarity sums, comes with R3 and guards everything after it.

**Clashes, solved**
1. *The line* (CL2, LK3): hue from the figure, darkness and thickness from the floor, a cream edge on dark floors. One shader. On Battery saver too, but only the pieces.
2. *Surroundings* (CL3, LK4, B3): one setting for each place. As a few sums in the shader of the scenery, or painted into the corners, whichever is simpler: nothing has to be cut loose or wait for EN4. Paler by day, **darker by night**: a pale mist would put out Fireflies' night.
3. *Fresher colours make scenery louder* (LK3 against CL3): never one without the other, so R3 is one version.
4. *Fireflies changes its look once:* IM7's glass waits for R2. For Starfish, choose IM7's tone curve with R3 on.
5. *Rings.* Fireflies, Starfish and Penguins use rings to say something. So GF3's ring only comes where a touch has no answer of its own, and never looks like those: thin, short, gone in 0.42 s. What can be moved answers with "give". In calm it only fades.
6. *Pace* (GF2, GF5). Motion was made slower on the owner's wish, and that holds. Only a second touch of the child speeds something up, over 0.4 to 0.5 s and not 0.25 (in calm as now, at once), and what is new in a level is always shown at its own pace once. Walking faster in Burrow (GF5): the owner chose the middle way, walking 1.4 times as fast, about 4.2 s a push, the push itself as slow as now.
7. *Triangles* (AN1, AN2, LK5): Pip and the animals first, they are looked at. Scenery gets what is left in the budgets of the tests; budgets are not raised for it.
8. *Sharper or richer* (LK6): last. First everything above within the time of today, measured on the device. IM4 decides which device may have it.
9. *Bigger hats and Pip nearer* (CL1, AN): Pip may not cover a penguin; he moves aside on a tablet. Clip limits stay, so hats may end at 1.25.
10. *One game, one pull request at a time.* Order in a game: move (P, L), AX3, then R. R1 and R2 may run side by side with each other and with moves elsewhere.

**The budget** (after the second measurement on the old iPad, 2026-12-26; the sums are in [`research/technique.md`](research/technique.md), section 1). A busy picture takes 27 ms there as a game draws it, about 37 a second and uneven. 60 is out of reach, so IM4 makes it a **steady 30**, at full sharpness.
That leaves about 2 ms now and **about 6 after IM3**. Triangles, figures, draw calls and one simple layer are cheap; light and shadow worked out for every pixel are dear. R1 to R8 together come to about 3 ms, so they fit. A step that costs more than 1 ms on the device page goes back, or gets a lighter form there.
IM8 fits only as a light one, 3 ms at most, and stays off there until that is measured.

**For every step.** Pictures before and after at 375x667 and 1024x768, in colour and grey. What the owner chose from pictures may go live when the checks are green; anything that turned out different is shown again. Calm mode is tried.
The device page gets a line for Pip's painted face, large, with R5. R3 and R7 need not wait for one: layers and triangles are measured.

## 6. Traps found

- `plainMaterial` and the toon light must exist once. A game that keeps its own `materials.js` beside the engine's installs the light twice. Re-export the engine's.
- `sceneInk` depends on the height of the floor: -0.3 in Wind-Ups, 0 elsewhere. Pass it.
- The tin and brass of Wind-Ups are `#ifdef`s in the toon light. They can be in the engine's light for all: without the define the picture is the same.
- `NAMES` (bones) was a constant that counted the key. With `extras` it is `namesWith(extras)`, also in the tests of the key.
- TypeScript reads no exports through `export *` from plain JS in `node_modules`. The package ships `.d.ts` files (`tsc --declaration`), kept in git, with a test that they are up to date.
  Fireflies is green then. Wind-Ups checks more and uses TypeScript 7.1 where the others use 5.9: `geo.js` must keep the JSDoc types of its own copy.
- npm 12 refuses packages from GitHub. Put `allow-git=root` in `.npmrc` of every game now; npm 10 does not mind it.
- The engine may not have a `prepare` script: npm would install its tools in every game. The games use `prepare` for the hooks; name it otherwise here.
- `three` is a peer dependency with the exact version of the games. A second copy breaks `instanceof` and doubles the download.
- `sideEffects` must name the CSS files, or the build drops them.
- Tests that measure time fail when the machine is busy. Run them alone.
- `node --test` needs the CSS stub of `tests/helpers/register.mjs` for CSS in the package too; it already works on any path.
