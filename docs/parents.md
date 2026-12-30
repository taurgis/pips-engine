# "How it is going": a page for parents in every Pip game

Asked by the owner on 2026-12-30: statistics for parents in all games, most of all in the arithmetic game, and shared here where that can be. **State: a proposal with a working trial. Not built yet.**
Why it is like this: [`research/parents.md`](research/parents.md). The trial: [`reference/parents/`](reference/parents/README.md).

## 1. What a parent sees
A sixth part of the grown-ups corner, the first one, and the one that opens. Behind the sum, as all of the corner. From top to bottom:

1. **The last 7 days.** One bar a day with its minutes, and in a sentence on how many days and how long. From the second week on also four weeks, in one line. No bars when nothing was played: seven empty places look like a reproach.
2. **What was practised,** or **how far your child is.** A game with exercises names each one that was touched, with "Goes well" or "Practising". A game with levels says how many are solved, in which place the child is, and draws its parts.
3. **A list of the game's own,** at most six things. In the arithmetic game the sums that come back; in the puzzle games what Pip said after a clever moment.
4. **Nice to do together.** One question to ask the child.
5. **Where this is kept:** on this device, sent nowhere, and look at it together.

## 2. Rules
- No score, percentage, average, comparison with others or with age, and no school years.
- **Never the time per sum or per level.** It is not measured either.
- No streak, no target line, no alarm, no red. "Practising" is not a fault.
- What was not touched is not listed as missing.
- No promise that a game makes a child better at school.
- Colour is never the only signal: a state has a drawing and a word.
- **The child may know.** The button to the corner says "how it is going", in sight of the child.
- Only on this device. Starting over erases it. It goes along in the copy that an adult makes.

## 3. How it works
| Part | Where |
| --- | --- |
| The days: `cleanLog`, `fileDay`, `playedDays`, `mergeLog` | `platform/play-log.js`, new |
| Today stays in `playToday`. When a later day begins, the day that is over goes into `playLog: { "2026-12-29": [seconds, finished] }`; 28 days stay | `app/play-time.js` and `app/around.js` call `fileDay` |
| The page | `ui/settings/corner-progress.js`, `progress.css` |
| What the game says: `progress()` gives `road`, `groups`, `about`, `lists`, `ask`, in the language of now | a callback of the settings (`more` of `createAround`) |

- **A game that gives no `progress()` looks as it did,** and one without `playLog` in its save keeps no days.
- **Old saves stay readable.** A new field needs no new version: the checksum is over what was stored, and a missing field becomes empty. The field stands last in `sanitize()`. A tab with an older version that saves drops the days, nothing else.
- In the save the days are at most about 800 characters.
- Days from before this version are not there. Levels, stamps and rounds are, so the page is not empty on the first day.

## 4. What each game says
| Game | Says | New in its save |
| --- | --- | --- |
| Post | Steps by area; "Goes well" from 7 of 8 right at once over the last 8 to 16 first tries, in a mix too; the stamp; up to six sums that come back, with their answers; a question about one of them with the tip of the game | `recent`: for each step the last 16 first tries as `1` and `0`. `playLog` |
| Penguins, Fireflies, Starfish, Burrow | Levels solved of 200, the place, the twenty parts; what the game asks of a child; what was said at clever moments; a question about looking ahead | `playLog` |
| Wind-Ups | The same with its sets and rooms | `playLog` |
| Sunfair | The days, what stands in the park (rides, stalls, green), and "let your child show you round" | `playLog`, with `counts: 'days'` |
| Pocket Forts | Islands taken, medals, stickers; a question about planning | `playLog`, with `counts: 'islands'` |

Pocket Forts has a corner of its own: it takes `play-log.js` and draws the page itself, in its own look. For Sunfair and Pocket Forts nothing was tried yet; look first at what their saves hold.

**In the arithmetic game this changes a choice.** Its `docs/design.md` said that parents get no list of mistakes. They still get no score, but they do see up to six sums that come back anyway. That section changes with it.

## 5. Packages
| Id | What | After |
| --- | --- | --- |
| **PA1** | The engine: `engine.patch` made into finished code, the words in sixteen languages, tests of the page (nothing of it before the sum, arrow keys over six parts, an empty save), a section in `how-to.md`, a version | the owner's yes |
| **PA2** | Post: `post.patch` finished, its tests, `design.md` sections 5, 6 and 9, `architecture.md`, the privacy page. Its new words in every language it has by then | PA1, and nobody else in its `src/app/` |
| **PA3** | Penguins first (`penguins.patch`), then Fireflies, Starfish, Burrow, Wind-Ups. A pull request each, with its words in sixteen languages and its privacy page | PA1 |
| **PA4** | Sunfair | PA1 |
| **PA5** | Pocket Forts | PA1 |

**The privacy page of every game** says that today's play time is kept. That becomes: the play time of the last four weeks and, in Post, how the last sums of each step went; and that an adult can see this in the grown-ups corner.

Done when, for each: an old save opens with everything in it; the day turns over in the middle of playing; two tabs; starting over empties it; the page is looked at in 320x568, 375x667, 667x375 and 1024x768, in the longest languages and from right to left, empty and full.

## 6. What the trial showed
- Unit tests of the settings, the platform and the app here: 223 pass with the change and none was touched, and seven new ones for the days.
- In Post and Penguins only the tests that compare a whole save fail, because the new, empty fields are in it.
- Not done in the trial: other languages than Dutch and English, the types of the saves, the browser tests, a real phone or a screen reader.
- **Six parts take room on a phone:** three rows at 375 px, four at 320 px. The page starts below them.
