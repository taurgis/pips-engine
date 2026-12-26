# EN1: tests that draw

Status: done. Nothing in `src/` or `types/` changed, so there is no new version and no game has to do anything.
The WebKit browser tests of the games and a first one for Forts, which the plan lists under EN1, go with T1.

## What is in it
- `npm run draw` (`tests/draw/`): 70 cells of materials and Pip, the gallery and the device page, in a real browser.
- A job `draw` in the workflow: Chromium and WebKit on every pull request that changes more than documents, beside `checks`. The gallery is only published when both are green.
- `npm run compare` also plays the five games (`boards.mjs`): the start screen and three levels with different places, Balanced and Battery saver, standing and in the first move, with counts beside the pictures. `try` shows both.

## What the plan asks, and how it was checked
- **Three.js 0.188 is red without EN2 and green with it.** In a copy, in Chromium. With 0.188: shaders refused (`RE_IndirectSpecular_Toon`), all 70 cells named, the gallery red. With the two lines of EN2 left out as well: green, and no block of any cell moved at all. The version here stays 0.187.
- **A figure that is missing or wrong is red.** Each broken on purpose in a copy, 0.187:

| Broken | Cells named |
| --- | --- |
| the loose end of Pip's scarf gone | 28, every Pip |
| his tail gone, his body gone, his ink line gone | 28 each |
| no steps in the toon light | 29 |
| the toon light not installed | 60 |
| rim light gone | 7 |
| tin finish lost, brass finish lost | 6 each |
| ink in another colour | 70 |
| instance tint ignored | 6 |

- **It keeps noticing.** Every run breaks a shader and five figures on purpose, in each browser, and is red when one goes unnoticed.
- **Steady without a graphics card, on GitHub.** Chromium draws exactly the numbers of `expected.json`. WebKit is within 7 of 255 in every block; only the count of the thin ink line differs much (68 against 111 in one cell), so that one limit is wide.
- **Not slow.** The job takes about a minute, half of it installing the browsers, and runs beside `checks`.
- **Boards of five games, the same twice.** Each game's newest `main` played twice on one machine: 0 pictures differ. Against a copy with a thicker ink line, `compare` named the difference, and not on Battery saver, which has no ink line. The first tries differed by a few pixels: the stand-in clock starts a millisecond or two apart, so the time is now told in whole steps of a picture.
- **Counts.** Draw calls, triangles, programs, programs built while playing and kilobytes a picture. A tenth up is named. Litter wobbles by about a tenth by itself.

## What was not checked
- A real iPad or phone. WebKit on Linux reads the shaders as Safari does, but it is not Safari, not iOS 15 and not its graphics chip.
- The sheet has no boards, places or other animals of the games: what moves into the engine adds its cells.
- A change of a few pixels passes `draw`. `compare` is the pixel check.
- `try` and `roll-out` with the new pictures on a game that takes the engine: `compare` was run by itself.
- On Battery saver the games leave out the shadow and the ink line. The sheet draws both there too, to try every shader.

## What would also suit the games
The same stand-in clock and seeded chance would give their browser tests pictures that do not wobble.
