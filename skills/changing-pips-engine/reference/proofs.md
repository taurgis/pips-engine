# Which proof for which change

Always: `npm run verify`. `<old>` and `<new>` are checkouts of a game before and after, both after `npm ci`.

| What changed | Run | It says |
| --- | --- | --- |
| `src/` or `gallery/` | `npm run draw` | every material and Pip still draw |
| `src/` | `npm run try -- all` | every game's `verify`, and its pictures before and after. It is long: run it once, at the end |
| one game on a branch of its own | `npm run try -- ../checkout:pips-<game>` | the same, for what is committed there |
| anything a board shows | `npm run compare -- <old> <new> pips-<game>` | 0 pictures differ, and no count rose by a tenth |
| how a board looks | `npm run clarity -- <old> <new> pips-<game>` | whether it still stands out |
| screens, style sheets, words | `npm run compare:screens -- <old> <new> pips-<game>` | the screens in eight languages |
| the screen of a level, cards | `npm run compare:cards -- <old> <new>` | the cards, side by side |
| sound | `npm run compare:sound -- <old> <new>` | the same samples |
| the save | `docs/reference/store/compare.mjs` (`docs/how-to.md`, "A game takes the save") | the same answers and bytes |
| state and menus | `docs/reference/state/compare.mjs` | the same |

- `npm run draw -- --update` is only for a change of look that is meant, never to get past a figure that broke.
- A change of look: show the owner old beside new before it is merged.
- Tests that measure time fail on a busy machine. Run those alone.
- A phone-sized browser is not a phone, and draw calls are not frames per second: say what was not checked.
