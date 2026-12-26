# Changes

Versions that change a look say so on top, with "looks".

## 0.3.0

No look changes. A game that takes the engine's `materials.js` draws the same; the rest is new and for a game to take up ([`docs/how-to.md`](docs/how-to.md), "A game takes its board from the engine").

- `look/`: the board itself. `Engine.js` (renderer, scene, camera, `rest` and `close`), `lights.js`, `tone.js`, `quality.js` (with a sharpness factor, 1 for now), `warm.js`, `watch-shaders.js` and `pace.js`.
- One material for each kind of mesh, only for the draw (`kinds.js`): Three.js no longer works out the program again several times a picture. No mesh changes and no draw order changes.
- The toon light no longer replaces `RE_IndirectSpecular`, so it does not hang on Three.js' arguments there.
- `materials.js`: `soft('tin')` and `soft('brass')`, and `sceneryMaterial` with `setMist` for a "quiet picture", at 0.
- `shadow.js`: the one place where the sun's shadow lookup can be replaced. Nothing calls it yet.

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
