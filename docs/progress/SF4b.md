# SF4b: Sunfair's settings

Status: done. Sunfair takes the settings, the language picker and the grown-ups corner from the engine (0.25.0). Its own are the look (`settings.css`, `corner.css`), nine words in sixteen languages (`own-messages.js`) and what it passes in.

## What the engine needed
All optional, so that the other games stay as they are ([`how-to.md`](../how-to.md), "A game takes the shared screens").
- `look.switches(save, change)`: switches of the game after the others, on the first page and under accessibility. Sunfair's balloons.
- `look.qualities`: its own picture qualities (`middle` and `low` where the others say `balanced` and `saver`).
- `look.breaks`: what a break can be counted to. The plan did not name this one: Sunfair counts park days (1, 2, 3), the others levels (3, 5, 10).
- `callbacks.newerSave()`: another warning when a save of a newer version is in the way.

Where the code differed from the plan: a drawing of a game's own comes in with `addIcons`, as elsewhere, so a switch does not take an element. The 25 texts that Penguins and Sunfair both say their own way did not move: every other game would have had to take the old text over.

## What the plan asks, and how it was checked
- **Nothing looks different.** The screens of Sunfair's `develop` and of the branch, in eight languages at 375x667 and 1024x768, with the settings down to their foot, the balloons off, a chosen quality and break, a newer save and every page of the corner: of 388 pictures only 7 start screens differ by a few pixels, and the old game compared with itself differs on 9. `tools/compare/screens.mjs` has no Sunfair, so a copy of it with these steps was used.
- **The same words.** All settings texts of Sunfair in all sixteen languages are the same as before.
- **The tests.** Sunfair's own tests of the settings stayed as they were and pass. The engine has tests of the new arguments (`tests/ui/settings/own.test.js`).

## What was not checked
A real iPad or iPhone, and no child has used it.

## For the other Pip games
Nothing to take: no game passes anything new.
