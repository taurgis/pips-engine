# How the games feel: what a critical player found

Looked at on 2026-12-26: Wind-Ups, Fireflies (with its new first levels), Starfish, Penguins, Burrow and Pocket Forts, early and late levels, 375x667 and 1024x768.
This is about how the games **answer**: touch, pace, waiting, winning, going on. Not about new ideas, levels or rewards, and not about how things look or how an animal walks; those have reviews of their own.

**How it was measured.** Each game ran in a browser on a clock of its own that moves 1/60 s at a time, so slow drawing does not count. Every level was solved with its own plan. Written down: each sound, each change in the picture, when a finger can go on.
The times are the games' own. What a slow device adds comes on top. No real device, no child, and nobody listened: when a sound comes was measured, not how it sounds.

## In short

The puzzles are good and the pictures are friendly. What makes them feel cheaper than the best games for this age is what happens **between** the finger and the puzzle:

1. The games are slow to say "I felt that".
2. Whoever is impatient sees things jump, whoever is patient waits.
3. Winning is the flattest moment instead of the best one.
4. The next level is a hard cut.

Wind-Ups does the first three well, and is the most fun to touch. It is the measure for the others.

| Rank | Id | What | Games | A child notices | Cost on an old iPad |
| --- | --- | --- | --- | --- | --- |
| 1 | **GF1** | **The win**: a short breath, stars from the place where it happened, camera leans in, then the card | Fireflies first, then Penguins, Burrow, Starfish; Wind-Ups its stars only | at every level | one draw call for about a second; 0.04 ms of sums (measured), about 0.15 ms when the processor is six times slower |
| 2 | **GF2** | **Hurry, do not cut**: a finger that comes early makes the rest fly by in about a quarter of a second, then counts | Burrow, Penguins, Starfish; the flight in Fireflies three times as fast after a tap | every impatient child | nothing extra: the same picture at another moment |
| 3 | **GF3** | **Every touch answers**: a ring under the finger in the same frame, a soft tick, and what is touched gives a little | all | at every touch | one small layer of the page (estimated about nothing) |
| 4 | **GF4** | **Passage**: a wave in the colour of the game between two levels | all but Forts | at every level | two flat layers for 0.7 s (estimated 1–2 ms); the board need not be drawn while it is covered |
| 5 | **GF5** | **Burrow walks faster, pushes as slowly as now**: 5.0 s a push becomes 3.8 s | Burrow | at every push | nothing |
| 6 | **GF6** | **Notices wait** in Forts: a new sticker never covers the fight | Forts | in the first fights | nothing |

GF1 to GF5 were built in throwaway copies of Burrow, Fireflies and Penguins and can be played there beside the games as they are. All costs still have to be measured with the device page (IM1).

## What was measured

Milliseconds from the finger. "Rest" is when nothing moves any more.

| | First sound | A move takes | The last move | Card after the win |
| --- | --- | --- | --- | --- |
| Wind-Ups | 83 (winds up), 233 (drives) | 450–700, a chain 1,300–4,400 | the same | 900 |
| Fireflies | 0 (picks up a light) | a flight 3,400 (level 1), 4,600 (12), 8,100 (145), 11,900 (64) | the same | 200 |
| Starfish | 0 (lifts) | 1,200–2,900 | 5,900–6,400, the animal swims out | 200 |
| Penguins | at lifting the finger | 2,500–4,500 | 2,500–3,700 | 200 |
| Burrow | **1,150–1,380** | **5,000, always** | 5,000 | 200 |

Sounds and pictures when touching something that is not the move:

| Touched | Wind-Ups | Fireflies | Starfish | Penguins | Burrow |
| --- | --- | --- | --- | --- | --- |
| Empty ground | nothing | nothing | nothing | nothing | nothing |
| Somebody or something of the board | sound at 420–550 | a lantern: nothing | sound at 0 | picture at 0, no sound | picture at 134, no sound |
| Pip | speaks at 100 | speaks at 100 | speaks at 100 | speaks at 100 | speaks at 100 |

## GF1 The win

- Fireflies is the plainest: the last lantern lights, 0.6 s nothing, a tune, a still card with "Hooray!". Nothing flies, nothing bursts. In a game about light.
- Penguins, Starfish, Burrow and Wind-Ups throw the same little squares of paper over the whole screen, whatever was done. It says "you won", not "look what you did".
- In four games the card comes 200 ms after the end, and the board shrinks to make room for it, in Fireflies and Burrow in one frame. So the party is covered as it starts. Only Wind-Ups waits.
- In Penguins 0.9–1.4 s of nothing lies between the last splash and the party.

**Do.** One moment, the same in every game, with its own shapes and colours:

| After the end | |
| --- | --- |
| 0 | the tune; stars (or leaves, drops, sparks) burst from **where the last move ended**, then from the others one after another |
| 0–0.5 s | the camera leans in by 6–7% |
| about 0.95 s | the card comes, while the camera glides to its new place, as it does in Penguins and Starfish |
| a tap | skips to the card. A card ignores the finger that called it, as it does now |

- In Fireflies every lantern that lights gets a small burst too: light that arrives does something. The wait after the last one goes from 0.6 to 0.25 s.
- Why from the place: in a study with 1,699 players, feedback that depended on success raised every motive to play, while only making everything louder lowered them ([CHI 2024](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)). Grown-ups and another kind of game, so a hint and no proof.
- The buttons of the level go away during the party, or a glowing "Go" asks for a tap that means nothing (found in the trial).
- Calm: no burst, no lean, no glide; the card after 0.3 s.
- Not more than this. Medium effects were liked as much as strong ones and better than none or the most extreme ([survey, 2020](https://ar5iv.arxiv.org/html/2011.09201)).

## GF2 Hurry, do not cut

The rules are ahead of the picture, which is right: a finger always counts. But in Burrow, Penguins and Starfish the picture then **jumps** to its end in one frame.
With 0.4 s between moves, a plank in Starfish that would swing down hangs there at once, its sounds never come, and in Burrow and Penguins a whole push or slide disappears. That is just what a child has to see to understand the game: who goes where.

**Do.** What still moves goes on, quicker and quicker, and is there in about a quarter of a second. Then the finger's move starts. Only the last sound that matters is heard (a home, a row).

- Another puzzle maker tried a queue, a cut and a speed-up, and kept the speed-up ([devlog](https://marcosd.itch.io/dis-pontibus-2/devlog/293219/input-queues)). Games know it as input buffering.
- **Not quite right yet.** In Penguins a quarter of a second reads well. In Burrow a whole push of nearly 4 s goes by in some ten pictures at 60 a second, five at 30: better than a jump, but hard to follow. Try 0.4–0.5 s there.
- Trial: the pace of the clock of the move climbs from 5 to 26 times. Nothing else runs faster, so springs stay steady and no extra picture is drawn. Nobody goes anywhere they did not go before, so `npm run clip` measures the same ways.
- The finger waits up to 0.25 s, but GF3 answers it in the same frame. In Penguins a drag that starts during a slide is picked up where the finger is by then.
- **Fireflies**: a tap anywhere during the flight makes it three times as fast. Nothing does that now, and after a miss a child watches the same start again. Drawing during a flight that goes wrong stops it, as now.
- Starfish: the last 6 s are lovely the first time. The same tap has to make them fly by.
- Wind-Ups keeps its own way (three taps wait and nod). With a tap every 0.5 s at level 23, two of ten did nothing; why was not looked into. Do that with this package.
- Buttons over the board (AX3) and keys take the same way in as a finger.
- Calm: as now, at once, without a movement.

## GF3 Every touch answers

Makers of children's games say it in one voice: children want an answer to everything they touch
([Smashing Magazine](https://www.smashingmagazine.com/2016/01/designing-apps-for-kids-is-not-childs-play/), [Google](https://developers.google.com/building-for-kids/designing-engaging-apps)). Here a child who taps beside an arrow learns nothing, not even that the tablet works. In Burrow a right push is silent for more than a second.

**Do,** three layers, each useful alone:
1. **Ring** under the finger: white with an ink line, so that it stands out on every ground without colour. 0.42 s. Three elements of the page that take turns, moved with `transform` and `opacity` only. In the engine, once.
2. **Tick**: one very soft sound for a touch that has no sound of its own, never more than about ten a second, under everything else. Burrow also gets a soft push at once, not only at the mushroom.
3. **Give**: what is touched is squashed by about 6% and springs back. Pip and the scenery too: a bush rustles, a flower nods. The engine gives the spring; the game says what is under the finger. Fits B2 and B3.

- A miss stays neutral and kind, as it is: a shake of the head, a soft "no", never a buzzer.
- Calm: the ring fades without growing; no squash. The tick follows the volume of the effects.

## GF4 Passage

"Play" and "Next" swap the whole screen in one frame, after about 0.1 s. Then figures pop up. In Penguins everybody stands on open water for 0.1–0.3 s before the floe rises under them.

**Do.** A wave in the two colours of the game rises over the screen (0.28 s), the level is made behind it, and the wave leaves at the top (0.36 s). It also hides the hitch of loading, which on an old iPad is longer than here. The first picture a child sees is then a finished one.
- The level starts to come in while the wave leaves, so it costs a child about 0.3 s.
- While it covers, no finger gets through, so a double tap on "Next" cannot start two levels.
- Not for "Again" and "Step back": those have to be quick.
- Calm: a short fade.

## GF5 The pace of Burrow

A push takes 5.0 s at every level, and a level asks for 4.5 pushes on average: some 22 s of watching, against roughly 8 to 17 in the others. It was made slow on purpose, and the part that matters should stay so: the row that moves up and the one that pops out.
But 1.3 s goes into walking to the mushroom and 0.8 s into walking back.

**Do.** Walk 1.7 times as fast, push exactly as slowly as now. In the trial: 3.8 s. Only the clock changes, no position, so nobody can come closer to anybody.
Earlier the owner found movement in the games too fast. So this one is shown first, and its legs are looked at: they go 1.7 times as fast too. If that looks hurried, 1.4 gives about 4.2 s.
**Chosen by the owner on 2026-12-26: 1.4 times, about 4.2 s.** The 4.2 is worked out, not measured.
**Done** in Burrow ([pull request 18](https://github.com/taurgis/pips-burrow/pull/18), commit `148d321`), without waiting for GF2. Measured over all 900 pushes of the plans: a push took 5.0 s on average and now takes 4.15 s (3.9 to 4.5). From the shove until the last one has landed nothing changed. The bat takes a longer step: at the new pace its short ones fell between two pictures. Not seen on a real iPad and not tried with a child.

## GF6 Notices wait (Forts)

In the first fight five sticker notices came in 25 s, each across the top of the island, where the forts are that are being fought over. A reward that is in the way feels like a pop-up.
**Do.** During a fight only a small sticker flies to its button; the words come on the card at the end, which already shows them. One at a time.
When the last fort falls the island stands still for 1.3 s, with two notices over that very fort, and then the card comes. That second is there already: let the notices go and let the forts cheer, as in GF1, with its own code.

**Done** in Forts ([pull request 125](https://github.com/taurgis/pips-pocket-forts/pull/125), commit `cca842d`). The fight has no album button, so a book shows in the top corner only while a sticker flies to it. At the win the capture notice and the attack warnings go too. Not seen on a real iPad and not tried with a child.

## What is good and has to stay

- Wind-Ups: winding up, dust, the "!" of who wakes, the tune in the chest that grows with every toy, the count. Copy the thinking, not the code.
- Starfish: the lift at once and the holes that show where she can go.
- Burrow: everybody leans under the finger and shows who would come out. The best idea of the series for a child that dares not.
- Penguins: the floe that already tilts while a finger holds. Its pace was chosen by the owner after trying: leave it.
- Nothing punishes, nothing hurries, no clock.

## Looked at and dropped

- **Shaking the camera**: at this size it looks like a fault, and it is what calm mode is for.
- **Freezing a picture** for effect ("hit stop"): made for fights; here it reads as a hitch at 30 pictures a second.
- **Stars at every move**: then the win is worth less.
- **Vibration**: iPhone and iPad do not offer it to web pages. Forts and Wind-Ups have it for Android; the app can add it (D1).
- **Praise that counts up**, daily things, surprises for coming back: tricks, against the rules.

## Packages

New code in `src/feel/`, so it need not wait for a move. It imports `three` only in the burst and the camera; the ring, the passage and the hurry do not, so Forts can use them. Colours, shapes, sounds and texts are arguments.

| Id | What | Repos | After | Look changes |
| --- | --- | --- | --- | --- |
| **GF1** | `feel/win`: burst, lean, glide, and the time of the card | engine, 5 games | v0.1.0; in Burrow after BD1 and BD2 | **yes, show first** |
| **GF2** | `feel/hurry`; the board of each game takes a pace for what moves | engine, 4 games | with GF1 | only for who is quick |
| **GF3** | `feel/touch`: ring and tick; the "give" after A1 | engine, 6 games | AX3 in that game, which touches the same input | **yes, show first** |
| **GF4** | `feel/passage` | engine, 5 games | with GF1; in the same version as IM2, which it helps to hide | **yes, show first** |
| **GF5** | Walking in Burrow | Burrow | GF2 | **yes, show first** |
| **GF6** | Notices and the end of a fight | Forts | nothing | a little |

**Built in the engine** as version 0.8.0, in `src/feel/` ([`how-to.md`](how-to.md), "A game answers"), with two things as [`plan.md`](plan.md) section 5c says rather than as above: the ring comes only where a touch has no answer of its own, and is thinner than in the trial; hurrying takes 0.45 s. A game has these once it takes them.

- GF1 to GF4 are one version of the engine and **one pull request per game**, Fireflies first: it gains most. One engine package at a time in a game, as always.
- What is the same in the games' `effects.js`, `fit.js` and `timeline.js` comes along with B2, not before.
- Each package also checks: calm mode; that a tap skips; that a level that is won is never lost; that no flash comes more than three times a second; `npm run e2e`, because its program children tap faster than a child and will meet the passage and the later card.
- Done when: the ring is there in the frame of the touch; no frame in which a figure moves more than in the frame before it by a jump (compare rows of pictures at 0.4 s between moves); the card at 0.9–1.0 s; and the device page shows no more than 1 ms on top of a busy picture.

## Not checked

- A real iPad or phone, and a child. Whether 0.95 s before the card is a treat or a wait is a question for a child who has seen it thirty times.
- How the sounds sound together when a move is hurried.
- Starfish and Wind-Ups got no trial; Sunfair was not judged.
- Pocket Forts was played by a simple program: levels 1 and 45 to the end, level 160 for 44 s.
- The trial takes short cuts. In Penguins the stars come from three birds that swim by, not from the last row.
