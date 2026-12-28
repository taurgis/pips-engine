# Accessibility of the Pip games: findings and packages

Written 2026-12-26 from the newest `main` of the six finished games and `develop` of Sunfair (fbed489). Checked in the
running games in Chromium, unless it says "expected". Nothing was tried on a real iPad, with Switch Control, VoiceOver or a child.
This is the copy that counts, and each package marks here what it fixed, with the commit.

## 1. What is already right. Do not redo it

- **Colour blindness.** Boards of all seven games in normal colours, deuteranopia and grey: nowhere is colour the only signal.
- **Hearing.** Sound is off until chosen. Nothing needs it.
- **Reduced motion.** The calm switch and the system setting both work. Idle movement drops to about 0 in the five puzzle games.
- **Flashes.** Five puzzle games, a level solved, calm on and off: share of the screen that flashed more than 3 times a second was at most 0.5%
  (limit in Xbox guideline 118: 20%). Forts and Sunfair were not measured.
- **Time.** The puzzle games have no clock and unlimited steps back. Forts has "think time", which stops the game.
- **Targets.** No button under 44 px, none without a name. Left-handed layout, reading aloud and forgiving taps exist.
- **Dragging.** Penguins and Forts can also be played with taps. Only Fireflies needs a drawn line.

## 2. What is wrong

| # | Finding | For whom | Where |
| --- | --- | --- | --- |
| 1 | The board is a canvas with `aria-hidden`. Tab, Switch Control and VoiceOver reach only the buttons around it, so a level cannot be played | Switch, screen reader, two-button device | 5 puzzle games |
| 2 | Arrow keys do nothing on the board while a button has the focus. That is so after every Tab, and after a click where the browser then focuses the button | Keyboard, adapted controls | Burrow, Penguins, Starfish, Fireflies. Wind-Ups is right |
| 3 | A line can only be drawn by dragging | Tremor, weak grip, head pointer, switch | Fireflies |
| 4 | The floor of two rooms is a strong pattern over half the screen: red and cream rays (fairground), raspberry diamonds (toy shop). Lots of light-dark pairs; it also hides the toys | Pattern-sensitive epilepsy, migraine, autism, ADHD, low vision | Wind-Ups |
| 5 | Small or low-contrast pieces on a phone: signs on lantern boards 8 to 10 px; mole and otter about 25 px high against a nearly black tunnel; blue earmuffs on a dark blue body | Low vision | Fireflies, Burrow, Penguins |
| 6 | Small letters: 14 and 15 px in settings and on a few play buttons; about 100 places of 11 to 13 px in Forts; 12 px "Nieuw" in Sunfair | Low vision, dyslexia | all |
| 7 | Contrast too low: `.chapter-tab-meta` in Forts 3.29:1 at 11 px; `#settings-does-1` in Sunfair 4.39:1 (#425e66 on #ffc53d). Needed: 4.5 | Low vision | Forts, Sunfair |
| 8 | The visible text of a map button is not in its accessible name (3 a map), so voice control cannot find it | Voice Control | Burrow, Fireflies, Penguins, Starfish; Sunfair's island cards. Wind-Ups' map not checked |
| 9 | With sound off, a tap on Pip's struck-through speaker does nothing at all | Cannot read yet | Burrow seen; same code in the others, check Wind-Ups and Forts |
| 10 | The level title and Sunfair's tray lie outside a landmark | Screen reader | all |
| 11 | Forts is played against an opponent in real time. Think time helps, but the game cannot be made slower | Slow movement, slow processing | Forts |

## 3. Packages

One piece of work each. **Look** says whether a child sees a difference with every setting as it was.
Each package: fix it in every game named, tests with it, 16 languages, the game's documents, a line in this file.

| Id | What | Where | After | Look |
| --- | --- | --- | --- | --- |
| **AX1** | Small mends: 2, 7, 8, 9, 10 | 6 games, Sunfair small | now | hardly |
| **AX2** | Soft floors: 4 | Wind-Ups | now, the owner chose it on 2026-12-26 | **yes** |
| **AX3** | The board as buttons: 1 | engine, 5 puzzle games | AX1, engine E0 | no |
| **AX4** | Drawing lines with taps: 3 | Fireflies | AX3 in Fireflies | no |
| **AX5** | Readable on a phone: 5 and 6 | 6 games; Sunfair only the 12 px | AX1; figures after the engine moved them | a little, pictures before and after |
| **AX6** | Switch "Quiet picture". Replaced by "Extra clear" (CL4 in [`research/clarity.md`](research/clarity.md)), in the engine since 0.16.0 ([`progress/R8.md`](progress/R8.md)) | engine, 5 puzzle games | engine L1 and B2 | no, off by default |
| **AX7** | Forts: switch "Slower game", and its forts as buttons | Forts | AX3 | no, off by default |
| **AX8** | Checks that keep it so | engine tools, all games | AX3 | no |

Whether a child sees at once what matters, also with low vision, was looked into apart: [`research/clarity.md`](research/clarity.md), with packages CL1 to CL7 (proposed, not chosen yet)
and what they mean for AX5, AX6 and AX8.

Order: AX1 and AX2 now, they touch no file the engine packages move first (check `ui/base` and `package.json` before a rebase). AX3 as soon as the engine has
its first version. In one game repository only one engine package at a time, also these.

Other work on Burrow's look and on Fireflies' first levels started on 2026-12-26. Read its outcome first: if it takes the tunnels or the lantern boards along,
AX5 leaves those; if it changes how a push or a line works, AX3 and AX4 follow them.

### AX1 Small mends
- **Arrows.** In `src/input/*` (`HoldInput`, `SwipeInput`, `TapInput`, Fireflies' `keyboard.js`): an arrow key also counts when a plain button of the play screen has
  the focus. Take the focus off it, as Wind-Ups' `TapInput` does, then move the ring. Never when `event.target` is a field, slider, select or radio, or inside a dialog or card.
  Enter and space stay with the button that has the focus. Test: focus Home, press an arrow, the ring shows; Enter then plays the board and not Home.
- **Names on the map.** The accessible name begins with the text one sees, then adds what it means. Same mend in `Sunfair` island cards. Take `tests/a11y-label-in-name.test.js` of Forts along.
- **Contrast.** At least 4.5:1, by darkening the letters, not the ground.
- **Speaker with sound off.** The tap answers inside the bubble with one button: speaker sign and "Sound on". That button puts the sound on and reads the line. So no tap is dead and no
  sound comes unasked. Without a voice on the device nothing changes.
- **Landmarks.** The title inside `main` or `header`; Sunfair's tray in a `section` with a name.
- Sunfair gets only: names on the island cards, contrast, landmark. Straight to `develop`, its owner packages move fast, so fetch first.

### AX2 Soft floors
`src/render/rooms/fairground.js` `rays()`: `#e8605a` to `#fbc9a0`. `toyshop.js` `diamonds()`: `#e8618a` to `#f9b9cb`. The softer colours were tried. Look at all visits (day, evening,
morning), the start screen, the shelf page and the name on the start screen. `path()` in the fairground may no longer be needed. Rule for new rooms, in `docs/design.md`: nothing that
repeats over more than a fifth of the screen may differ more than about 0.2 in relative luminance. Measure it in a test from the colours, before the light.

### AX3 The board as buttons
One shared part in the engine, `src/ui/board-buttons/`, used by all five. In the engine since 0.2.0; how a game takes it is in [`how-to.md`](how-to.md). The games follow one by one.
- **What.** A `div role="region"` with a name (a plain group lies outside every landmark, which axe reports), before the other buttons in the page, holding one real `<button>` for every place that can be tapped now, also Pip where a tap makes him walk
  (Penguins). Transparent, at least 48 px, over the thing; smaller, down to 24 px, where two lie closer together or at the edge of the window. `pointer-events: none`, so a finger still goes to the canvas and nothing changes for anybody else.
- **Contract.** `createBoardButtons({ root, label, press, say })` and `update(stops)`, a stop being `{ id, x, y, name }`. The list comes from the game's own `stops()` (now only points: add
  `id` and `name`). `press(id)` calls the input handlers directly, as the keyboard ring does. Do not fake pointer events; the trial had to and `setPointerCapture` throws on them.
- **Focus.** Keep a button's element as long as its `id` lives, so a move does not lose the focus. If it goes away, focus the next in reading order. Show the existing ring (`.tap-mark`) on
  the focused button; in forced colours also an outline. Positions follow camera, resize and rotation.
- **Busy board.** A press while something moves is kept, one at most, and done when the board rests.
- **Double action.** Expected: VoiceOver and Switch Control send a click, or a touch at that spot that lands on the canvas, or both. So a click within 600 ms after a touch that the board took
  at the same place is ignored. Test both paths and both together.
- **Names.** Place first, then what is there, then what it can do: "Tunnel 2, left: mole, mole, otter". "Rabbit, row 2, place 3, can drive right". "Red bobble hat, row 1, place 4".
  "Starfish, holds two planks". "Empty hole". Take words from the makers of Burrow and Wind-Ups, which already have them in 16 languages. Never give away the solution.
- **What a move did.** A visually hidden `role="status"` says it in one short sentence when the board rests ("Otter comes out on the right"), only after a press on one of these buttons,
  so that nobody else gets extra speech. Reading aloud by the game itself stays apart.
- **Canvas** keeps `aria-hidden`.
- **Proven** with fake buttons, Tab and Enter only: Burrow 12 (5 taps), Starfish 12 (6), Wind-Ups 12 (6), Penguins 5 (4) and 7 (6) solved, and the focus came to Next. Penguins 12 stopped where Pip has
  to walk: he had no button.
- **Done when** in each game one level of every idea is solved with Tab and Enter in `e2e`, axe is clean, and the owner tried section 4 on an iPad.
- Order: engine and Burrow, then Starfish, Wind-Ups, Penguins, Fireflies (its lights; the lines are AX4).
- Honest limit: this makes the games playable with switches and for children with some sight. For a blind child Burrow is likely playable; the others ask a lot of memory. Do not promise it.

### AX4 Drawing lines with taps (Fireflies)
- Tap a light: it is chosen, it glows in a ring. Then every tap on the ground makes its line go straight on to there. Tap its own end, another light, or Go: done. Step back takes off one piece.
- Dragging stays exactly as it is. A touch that moves less than the tap distance is a tap. On an empty board with no light chosen a tap still does nothing (palm).
- The chosen light stays chosen until the child chooses another. In the trial each piece picked up the line by its place, and in level 55 a new piece grabbed the line of another light.
- With AX3: the lights, the lanterns and flowers, and a coarse grid of points are the stops, the grid only once a light is chosen. The pen of the keyboard stays.
- Proven: level 12 with 6 taps, 125 with 17. Check that straight pieces can solve all 200, with the solver, and say which cannot.

### AX5 Readable on a phone
- Letters of the child's own screens at least 16 px (the design says so already), settings and grown-ups' corner at least 15, nothing under 14. In Forts that is about 100 places: do it per screen, German and Russian at 320 px.
- Fireflies: signs on the lantern boards at least 14 px on a 375 px screen, by scaling the board with the camera.
- Burrow: the back of the tunnel lighter, so that the darkest animal differs at least 3:1 from it. Penguins: a pale rim or lighter blue for the earmuffs, 3:1 against the head.
- Pinch zoom stays blocked on purpose (a child got stuck in it); the magnifier of iOS works above it.
- Figures and lines are moving to the engine: make these changes after P3, A1 and L1, in the engine if the part is there.

### AX6 "Quiet picture"
A fifth switch under Accessibility, same place and name in every game, off by default, on by itself with the system setting for more contrast. With it: no loose things around the board, surroundings
flat and paler (a uniform that mixes the paint of the scenery with its mean), nothing living in the background, no confetti. The board, pieces and Pip stay. Needs a material of its own
for scenery, because it shares `plainMaterial` with the figures now; Wind-Ups' `floorMaterial` already is one. New save field in `sanitize()` and `app/preferences.js`.

### AX7 Forts
- Switch "Slower game" under Accessibility: the whole simulation, opponent and troops at 0.6. Scale the time step in one place, so that forecasts and goals, which count game time, stay right.
  It costs no star and no medal, and nobody says anything about it.
- Its forts as buttons with the shared file of AX3: "Your fort, 12", "Red fort, 20", tap one and then the other. Together with think time it can be played with two switches.

### AX8 Checks that keep it so
In the engine's tools, called by every game's `e2e`: axe on start, settings, map, play and card; smallest letter and smallest target; Tab and Enter through one level; the colour check of Forts (`tools/cvd-check.mjs`)
for the pieces of each game; flashes on one busy level. Each under a minute.

Built (0.23.0, `tools/check/screens.mjs`, [`how-to.md`](how-to.md) "A game looks at its screens"): axe, smallest letter and smallest target on start, map, settings and a level. Tab and Enter through a level was already in each game's own browser tests. Not built: the colour check of the pieces, the flashes, and axe on the card after a level.

## 4. To try on an iPad, about ten minutes, after AX3
1. Settings, Accessibility, Switch Control, with the screen as a switch: solve Burrow 3.
2. VoiceOver: is each thing named, does a double tap move once, is the result said?
3. Voice Control: "tap Level 12" on the map.
4. A keyboard: Tab, then arrows, then Enter.

## 5. Sources
- Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/intermediate/
- Xbox guideline 107 (input; other ways than dragging and drawing): https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107
- Xbox guideline 118 (flashes and patterns): https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118
- WCAG 2.2: 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.3.1, 2.5.3, 2.5.7, 2.5.8
