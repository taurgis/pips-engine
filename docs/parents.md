# "How it is going": a page for parents in every Pip game

Asked by the owner on 2026-12-30: statistics for parents in all games, most of all in the arithmetic game, and shared here where that can be. **State: the design is chosen by the owner (2026-12-30). PA1 to PA5 are built: every game has the page (engine 0.46.0, [`progress/PA1.md`](progress/PA1.md); Pocket Forts draws its own); how a game takes part is in [`how-to.md`](how-to.md).**
Why it is like this: [`research/parents.md`](research/parents.md). The trial: [`reference/parents/`](reference/parents/README.md).

## 1. What a parent sees
A sixth part of the grown-ups corner, the first one, and the one that opens. Behind the sum, as all of the corner.

**First one screen, to see in one look.** The owner found the first trial too full of text, so this screen has no sentences: tiles with a drawing, a large number and one to three words. It fits a phone of 375x667 without scrolling. From top to bottom:

| Tile | Shows | A tap opens |
| --- | --- | --- |
| Last 7 days | Seven small bars and the minutes together | Large bars with the minutes of each day; days and time over 7 days and over 4 weeks |
| Two of the game itself | A number and its name: "6 Goes well", "3 Practising"; or "60 of 200 levels", "3 clever moments" | The names behind the number, and one line that says what it means |
| Do together | One question to ask the child | The question large, and how to go about it |

Under it one line: it stays on this device. Nothing played: "Not played" in place of the bars, for seven empty places look like a reproach. A tile with nothing to count is left out.

**The parts of the corner become one row of drawings on a phone,** with the name of the open part under it. With words they took three rows at 375 px and four at 320 px, almost half of the screen. A tablet keeps the words. This changes the look of the corner in every game.

## 2. Rules
- No score, percentage, average, comparison with others or with age, and no school years.
- **Never the time per sum or per level.** It is not measured either.
- No streak, no target line, no alarm, no red. "Practising" is not a fault.
- What was not touched is not listed as missing.
- Text belongs in the details, one line for each. The first screen holds no sentence but the question to ask.
- No promise that a game makes a child better at school.
- Colour is never the only signal: a state has a drawing and a word.
- **The child may know.** The button to the corner says "how it is going", in sight of the child.
- Only on this device. Starting over erases it. It goes along in the copy that an adult makes.

## 3. How it works
| Part | Where |
| --- | --- |
| The days: `cleanLog`, `fileDay`, `playedDays`, `mergeLog` | `platform/play-log.js`, new |
| Today stays in `playToday`. When a later day begins, the day that is over goes into `playLog: { "2026-12-29": [seconds, finished] }`; the last 28 days with play stay | `app/play-time.js` and `app/around.js` call `fileDay` |
| The page | `ui/settings/corner-progress.js`, `progress.css` |
| The details | a layer of its own (`openDetail`), so that the back button of the device leads to the tiles. A phone hides the row of parts there |
| What the game says: `progress()` gives `tiles` (`drawing`, `figure`, `text`, `road`, `details`) and `ask` (`text`, `more`), in the language of now | a callback of the settings (`more` of `createAround`) |
| "52 min", "4 days" | `Intl.NumberFormat` with units, so no words to translate. Safari has it from 14.1 |

- **A game that gives no `progress()` looks as it did,** and one without `playLog` in its save keeps no days.
- **Old saves stay readable.** A new field needs no new version: the checksum is over what was stored, and a missing field becomes empty. The field stands last in `sanitize()`. A tab with an older version that saves drops the days, nothing else.
- In the save the days are at most about 800 characters.
- Days from before this version are not there. Levels, stamps and rounds are, so the page is not empty on the first day.

## 4. What each game says
| Game | Says | New in its save |
| --- | --- | --- |
| Post | Two tiles: how many steps go well (7 of 8 right at once over the last 8 to 16 first tries, in a mix too) and how many are being practised. Behind them the steps by area with the stamps, and up to six sums that come back, with their answers. The question is about one of those sums, with the tip of the game | `recent`: for each step the last 16 first tries as `1` and `0`. `playLog` |
| Penguins, Fireflies, Starfish, Burrow | Two tiles: levels solved of 200, with a block for each place, and how many clever moments. Behind them the places with their levels and what was said at those moments. A question about looking ahead | `playLog` |
| Wind-Ups | The same with its sets and rooms | `playLog` |
| Sunfair | The days, what stands in the park (rides, stalls, green), and "let your child show you round" | `playLog`, with `counts: 'days'` |
| Pocket Forts | Islands taken, medals, stickers; a question about planning | `playLog`, with `counts: 'islands'` |

Pocket Forts has a corner of its own: it takes `play-log.js` and draws the page itself, in its own look. For Sunfair and Pocket Forts nothing was tried yet; look first at what their saves hold.

**In the arithmetic game this changes a choice.** Its `docs/design.md` said that parents get no list of mistakes. They still get no score, but they do see up to six sums that come back anyway. That section changes with it.

## 5. Packages
| Id | What | After |
| --- | --- | --- |
| **PA1** | The engine: `engine.patch` made into finished code, the words in sixteen languages, tests of the page (nothing of it before the sum, arrow keys over six parts, an empty save), a section in `how-to.md`, a version | nothing: it can start |
| **PA2** | Post: `post.patch` finished, its tests, `design.md` sections 5, 6 and 9, `architecture.md`, the privacy page. Its new words in every language it has by then | PA1, and nobody else in its `src/app/` |
| **PA3** | Penguins first (`penguins.patch`), then Fireflies, Starfish, Burrow, Wind-Ups. A pull request each, with its words in sixteen languages and its privacy page | PA1 |
| **PA4** | Sunfair | PA1 |
| **PA5** | Pocket Forts | PA1 |

**The privacy page of every game** says that today's play time is kept. That becomes: the play time of the last four weeks and, in Post, how the last sums of each step went; and that an adult can see this in the grown-ups corner.

Done when, for each: an old save opens with everything in it; the day turns over in the middle of playing; two tabs; starting over empties it; the page is looked at in 320x568, 375x667, 667x375 and 1024x768, in the longest languages and from right to left, empty and full.

## 6. What the trial showed
- Unit tests of the settings, the platform and the app here: 230 pass with the trial, seven of them new, and none was changed. Types and lint are clean.
- The first screen fits without scrolling at 375x667 and 1024x768 in both games, and at 320x568 in Post. In Penguins it scrolls 22 px there, and in Post 40 px on a phone on its side.
- In Post and Penguins only the tests that compare a whole save fail, because the new, empty fields are in it.
- **To look at while building:** longer languages on the tiles; whether grown-ups know the parts by their drawings alone (a thing for the child test); the focus, which goes to the close button after Back and belongs on the tile that was tapped.
- Not done in the trial: other languages than Dutch and English, right to left, the types of the saves, the browser tests, a real phone or a screen reader.
