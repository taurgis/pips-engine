# H1b: the settings look the same way in every game

Status: done. In the engine as 0.38.1, and in all six games: the five puzzle games by pull request, Sunfair on `develop`.

A change of look, chosen by the owner from pictures of all six games:

- The title, Back and the close button of the settings stay in sight while a page scrolls (`ui/settings/settings.css`), and so do the parts of the grown-ups corner beside it on a wide screen (`corner.css`).
- One sign that there is more below, Wind-Ups' arrow over a fading last row: `ui/base/more-below.js` and `more-below.css`. The settings have it without a game asking. Burrow takes it for all its dialogs in place of its own round sign.

0.38.0 had a fault that a browser test of Burrow found before any game was published with it: the sign took 16 px off the height of its card, so a dialog that was still being filled got it and kept it. 0.38.1 gives the sign no height.

## How it was checked

- `tests/ui/base/more-below.test.js`: set when the card goes on, gone at its end, looked at again after a change of size and after a tap, silent once stopped.
- `npm run verify` and `npm run draw` green.
- `npm run try -- all`, and the start screens and settings of the five puzzle games compared before and after.

## Not checked

- No real phone or Safari 15: `position: sticky` and `display: contents` are within both.

## What would suit the games

A game with a sign or a head of its own for the settings drops it when it takes this version.
