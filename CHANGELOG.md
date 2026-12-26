# Changes

Versions that change a look say so on top, with "looks".

## 0.2.1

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
