# PA1: how it is going, the engine

Status: done (0.46.0). The games take it in PA2 to PA5.

## What the plan asks, and how it was checked

| Asked | How |
| --- | --- |
| `engine.patch` made into finished code | `platform/play-log.js`, `ui/settings/corner-progress.js`, `progress.css`, `progress-journey.js`. A game of levels gives only its places, its moments and a question |
| The words in sixteen languages | `ui/settings/progress-messages.js`; `tests/ui/settings/progress.test.js` asks every language for every text |
| Nothing of it before the sum, arrow keys over six parts, an empty save | the same file |
| Old saves, the day turning over, two tabs, starting over | `tests/platform/play-log.test.js`. Two faults of the trial were mended: a tab that was open while another started over brought the old days back, and starting over kept the date of a day that was over |
| A section in `how-to.md`, a version | "A game says how it is going", 0.46.0 |
| Looked at in 320x568, 375x667, 667x375 and 1024x768 | in Post and Penguins, empty and full; Dutch at every size, German and Arabic at some, Russian and Japanese at 320x568. Penguins asks to turn a phone on its side, so it has no 667x375 |

Looking changed three things: weekday names longer than four letters become single letters (they ran together in Arabic), a phone on its side shows the tiles in four columns without the part's heading, and the Japanese word under the count of moments is shorter.

## What stays
- At 320x568 the tiles scroll a little: 22 px in Penguins in Dutch and German, up to 53 px in Russian. At 375x667 nothing scrolls.
- The focus goes back to the tile that was tapped, after both ways back.
- The row of drawings in `progress.css` has 5 px between them, and it also lies on a phone on its side. Fireflies and Starfish list the parts there, with their words, and Fireflies asks 8 px between two buttons: both put that right in their own `corner.css`. The next version should take that in, so that those lines can go.

## Not checked
- A real phone or tablet, a screen reader.
- The translations by someone who speaks the language.
- Whether a grown-up knows the parts by their drawings alone, and whether the tiles say enough: that is for a test with parents.

## For the games
- A game whose save has a field of its own for the page merges and empties it itself: `mergeLog` and `fresh()` show how.
- The privacy page of every game that takes part names the four weeks of play time.
