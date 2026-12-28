# FO1: Pocket Forts takes the loose parts

Status: done. Pocket Forts pins 0.22.0 (`c8b57fa`), up from 0.8.0.

## What moved
Six of its files were copies of the engine's and are gone: `number-words`, `locale-list`, `slid-taps`, `ghost-taps`, `parental-gate` and `platform/sideways`. It imports `i18n/number-words.js`, `i18n/locale-list.js`, `ui/base/slid-taps.js`, `ui/base/ghost-taps.js`, `ui/base/parental-gate.js` and `platform/sideways.js`. Its tests of these stay, and now run the engine's code.

## What the plan asks, and how it was checked
- **The sound, with only the engine raised.** `compare:sound` is for games on `createSound`, so Forts was rendered with its own `AudioManager.renderOffline`: every theme, every effect in every theme, the moods, tension, pause, ducking and Pip's voice. 29 renders, 874 s, old against old and old against new: no sample apart by more than 2e-5 (one first run had 4e-5 in one theme, which two further runs did not). `src/audio` of the engine is the same at both commits.
- **No pixel.** Unminified builds before and after differ in three places: the notices text; `!important` on the calm ring of `feel/touch.css` (0.13.2), which computes the same in Forts, calm or not; and `isCorrect` also reading other scripts' digits (U1), which Forts already turned into 0-9 before asking.
- `npm run verify` and `npm run deadcode` of Forts are green.

## What stayed, and why
- **The turn screen** (`ui/turn.js`, `turn.css`): the engine's takes Pip from the loading screen, lies at another height and has other colours, and its words come from the engine's translator. Forts has its own.
- `ui/back-navigation`: not in the engine until D1.
- The store, the play limits, the updates, the settings, `ui.js`, `styles.css`, as the plan says.

## Not checked
A real iPad or iPhone, and Safari.

## What would also suit the games
- Forts' licence check is still its own copy. It could take `check/licenses.mjs` (T1); its tests import more from it than the shared one exports.
