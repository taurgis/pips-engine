# Is it clear? The Pip games through the eyes of a child

Looked into on 2026-12-26 on copies of the five 3D games, Pocket Forts and `develop` of Sunfair, at 375x667 and 1024x768. It builds on
[`../accessibility.md`](../accessibility.md) (AX1 to AX8), which checked rules: targets, contrast of letters, colour as the only signal. This one asks whether the thing
that matters stands out at once: also blurred, small, in grey, in sunlight on a dim screen, and with colour blindness.

**Simulated sight is not a child.** Nothing here was seen by a child, on a real device or in Safari. The pictures are Chromium drawn by the processor.

## In short

1. **What surrounds the board is louder than what a child plays with.** On a tablet the pieces hold 10 to 34% of the 5% most striking pixels. The rest is scenery, board and marks.
2. **The outline is one thin line of one colour in every place.** `#2e5a5f` disappears on the dark walls of Starfish and the roofs of Fireflies.
3. **The pieces of Penguins are too small and too alike.** On a tablet 50 to 63 px, 3% of the screen. What tells them apart is a hat of a dozen pixels.
4. The good news: one line that suits the floor, and a light mist round the board, help sight *and* look better. They cost next to nothing, and are for everybody.
5. A strong version is a **choice** in the settings, "Extra clear". It takes the place of AX6 "Quiet picture", which would only quieten and comes too late.

## 1. How it was looked at

- **Low vision.** Blur worked out from acuity and viewing distance. 0.2 is a blur of 2 CSS px, 0.1 is 4 (tablet at 40 cm, phone at 30 cm). Real low vision can also mean a missing part of the view or less contrast; that is not in it.
- **Sun.** Light of 40% of white over everything: about 10,000 lux on a glass that reflects 2.5%, on a screen of 200 nits.
- **Colour blindness.** Protan, deutan and tritan, complete (Machado 2009). And grey.
- **Edge.** Every board was drawn with and without its pieces. So for each point along the edge of a piece, the contrast between piece (or its line) and what really lies behind it is known. Aim: 3:1.
- **Standing out.** The 5% of the picture that differs most from what is round it, in lightness and colour, on four scales. How much of that lies on a piece? A simple sum of our own, good to compare two pictures of one game, not a measure of what a child looks at.

Levels 12, 45, 75, 110, 145 and 180 on a tablet, 12, 45 and 145 on a phone. The buttons are not in the numbers. The arrows of Wind-Ups and Burrow count as scenery, so those two are a little better than they seem.

| | Edge at 3:1 or more, tablet | phone | Of what stands out, on a piece, tablet | phone | In grey, tablet | Pieces fill, tablet |
| --- | --- | --- | --- | --- | --- | --- |
| Wind-Ups | 10% | 10% | 10% | 26% | 14% | 5.8% |
| Fireflies | 19% | 19% | 34% | 31% | 23% | 6.0% |
| Starfish | 24% | 36% | 28% | 49% | 28% | 9.1% |
| Penguins | 42% | 45% | 26% | 43% | 23% | 2.9% |
| Burrow, dark tunnels | 47% | 52% | 10% | 8% | 16% | 3.1% |

What children's sight asks, from studies:
- At seven sharpness is nearly that of a grown-up. Telling one thing from its close neighbours ripens later: at 5 to 6 it is still harder, at 7 to 8 about as good as for a grown-up ([study](https://www.biorxiv.org/content/10.1101/2025.03.27.645750.full.pdf)).
  For children with low vision that crowding is clearly stronger ([review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3416571/)). So space and size help more than detail.
- Searching among 32 things a child of 7 needs 1.8 s and misses 18%, a grown-up 1.1 s and 8% ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7300101)). Every loose thing beside the board is one more to search.
- With only the pictures that matter, children of 7 understood a story much better: 80 against 47% ([study](https://www.nature.com/articles/s41539-020-00073-5)). That is a book and not a game.
- 4.4% of boys and 0.6% of girls are colour blind ([review](https://pubmed.ncbi.nlm.nih.gov/40769301/)).
- The Xbox guideline asks 4.5:1 for what is needed to play, 3:1 when it is large, and names an outline, light and dark, and dimming the background as ways to get there ([102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)).

## 2. What hinders a child, worst first

| # | Found | For whom | Where |
| --- | --- | --- | --- |
| 1 | **Penguins: which hat is that?** Dark bodies all alike. Colour blind, the red, yellow and green hats are all olive; in grey and blurred only the shape of a tiny hat is left. The game is finding three the same | colour blind, low vision, everybody on a phone | Penguins |
| 2 | **Iron on iron, iron on a dark wall.** Overlapping plates of one grey-blue flow together, and which lies on top is the puzzle. Level 180: 11% of the edge reaches 3:1 | low vision, sun, everybody in late levels | Starfish |
| 3 | **Small board in a big sea.** On a tablet the camera keeps the whole swimming lane and extra sea in view. On a phone it already comes closer and eases out for the party | everybody on a tablet | Penguins |
| 4 | **Fireflies and lanterns are small and grey, the garden is not.** In grey the two halves of a lantern are the same; only the sign of 8 to 10 px says what it wants. Red roof: two reds and a flower as loud as a lantern | low vision, colour blind | Fireflies |
| 5 | **Things that look like pieces but are not.** Penguins on floes beside the board, a big orange toy fish in the pond, balls and stacking toys round the mat. Same style, same strength, sometimes bigger | 7-year-olds in general, attention | Penguins, Wind-Ups; flowers in Fireflies |
| 6 | **Battery saver takes away the line**, together with the shadow. So the oldest device, often the one a child gets, has the least clear picture. Burrow's light tunnels put it back there | old devices | Wind-Ups, Fireflies, Starfish, Penguins |
| 7 | **Light tunnels help the dark animals and cost the light ones.** Level 145 (mole, otter) from 40 to 53% of the edge, level 9 (rabbit, hedgehog) from 65 to 14%. The light tunnel is right, the thin line is not enough for it | low vision, sun | Burrow |
| 8 | **Step back and Again are twins**: two round arrows of 22 to 28 px. Again can be taken back, so nothing is lost, but a child who cannot read has to guess. Their order also differs: Wind-Ups has Step back first, three others Again first. Help, with Pip's face, is found at once, even at acuity 0.1 | cannot read yet, low vision | 4 games |
| 9 | **What I picked up hardly shows.** Penguins: a thin white ring on white ice. Starfish: the star only grows a little, while the holes it can go to are very clear. Burrow's way in and out is clear | low vision, sun | Penguins, Starfish |
| 10 | Park full of detail: trees, flowers and shadows at the strength of Pip and the visitors | low vision | Sunfair. Not now: the game is being built, and its pictures are baked |

**What is right and should be the example.** Forts: a big number with a sign of its own shape on a light tag, on a quiet island in an empty sea. Readable in every simulation, also blurred and colour blind; only its small letters are weak (AX5).
Wind-Ups: a pale mat, large toys, an arrow that says "this one can go". Starfish's green rings round the open holes. No game leans on colour alone; that stands, but a shape of a dozen pixels is a weak second signal.

## 3. What helps, and was tried

Tried in the real games by changing materials in the page. Cost: one frame, balanced, 1024x768, drawn by the processor. **Not milliseconds of an iPad**: the test page has to say those, against 22 ms for a busy frame.

| | Edge at 3:1 or more | On a piece, of what stands out | Frame |
| --- | --- | --- | --- |
| Starfish 180: light edge and mist | 11 to **51%** | 26 to 34% | +2% |
| Starfish 180: extra clear | 11 to **97%** | 26 to **79%** | as above |
| Fireflies 145: light edge and mist | 27 to 31% | 26 to **53%** | +4% |
| Wind-Ups 45: thicker dark line and mist | 6 to **29%** | 3 to 9%, in grey 20 to **47%** | the line 0, the mist +4 to 9% |
| Wind-Ups 45: extra clear | 6 to **60%** | 3 to 12%, in grey 20 to **59%** | the same |
| Penguins 145: nearer, bigger hats, thicker line | 42 to 54% | 6 to **20%**; pieces fill 1.7 to **4.0%** | not measured, more of the screen is ice |
| Burrow 9, light tunnels: thicker dark line | 14 to **63%** | 15 to 25% | 0 |
| Burrow 145, light tunnels: thicker dark line | 53 to **81%** | 17 to 26% | 0 |

**The line suits the floor.** On a light floor (mat, ice, light tunnel) darker and thicker: `#12353b`, 0.036 to 0.045 instead of `#2e5a5f`, 0.022. On a dark or middling floor (wreck, roof, pond) the ink stays and a light edge comes round it: `#fff8e6`, 0.05, a second hull.
Pip gets the same edge as the pieces. It reads as a cut-out sticker, which suits the games.
- A light edge on a light floor does harm: on Wind-Ups' mat and Penguins' ice it ate the dark line (Penguins 48 to 37%). So it is one or the other for each place, never both everywhere.
- Push the hull back in depth, about 0.3 of a unit, so that it shows round the whole figure and not in every fold. Without that the hedgehog's spines and the mouse's ears clot, as they did in the trial with the dark line. In Starfish 0.02 at most, or the edge between two plates is lost.

**Mist round the board.** Outside a soft rectangle round the board, scenery goes 35 to 40% towards one pale colour of the place and loses 15 to 25% of its colour. It looks like depth and keeps the place's mood. A lighter colour than the scenery, or it gets dull: a grey mist was tried and looked sad.
- Measured on the screen (`gl_FragCoord`), so it works on every material and on a mesh that holds both mat and floor. Goals, marks, animals behind a porthole, Pip and the end card stay outside it.
- It is nearly free richness: a place may have as much as it likes, as long as it lies in the mist.

**Hats.** 1.35 times as large, and four steps of lightness: party hat `#ffd84a` light, ear muffs `#6fcbff` light and at the sides, bobble `#f0364d` middle with white, top hat `#1f8a4c` dark. Then grey and colour blind can be told apart, also blurred.

## 4. For everybody or a choice?

- **For everybody:** the line that suits the floor, light mist, a nearer board, bigger hats and signs, an ink line on Battery saver. No child has to find a switch for what simply looks better. A child of 7 will not say that it sees poorly.
- **A choice, "Extra clear"** under Accessibility, off by default, on by itself with the system setting for more contrast (Safari 14.1 and later): mist 60 to 75%, also over wall and floor of the board, 75 to 85% of the colour of the scenery gone, edge 0.085 or line 0.05, no loose things, nothing living in the background, no confetti. It is a new look and too strong for everybody.
- No separate "large" setting. The board already fills what the buttons leave, once the camera of Penguins comes near. The magnifier of iOS works above it.
- Calm mode stays what it is. The mist and the line do not move. "Extra clear" and calm go together and neither turns the other on.

## 5. Packages

They fit beside those of [`../plan.md`](../plan.md) and AX. Changes of look: pictures before and after to the owner first. **CL1 to CL3 give most.**

| Id | What | Where | After | Cost |
| --- | --- | --- | --- | --- |
| **CL1** | Penguins near and different: camera as on a phone while playing, easing out for the dive and the party; hats 1.35 times in four steps of lightness; a thick ring under who is picked up | Penguins | P1 there. Not the engine | Middle. Hats touch what `npm run clip` measures: limits stay, so perhaps 1.25. Tests of the camera on a tablet. No frame cost expected, measure it |
| **CL2** | A line that suits the floor: `edge` for each place, dark or light, with colour, thickness and depth; on in "saver" too | engine, 5 games | L1 (A1 not needed) | Small. Dark line nothing. Light edge 2 to 8 draw calls, 7,000 to 11,000 triangles, 0 to 7% of a frame in software. Line on Battery saver 1 to 9% there. IM3 gives more back |
| **CL3** | Mist round the board: `mist` with a colour, a strength and the rectangle of the board. The uniform of `sceneryMaterial` that L1 already makes, plus the rectangle | engine, 5 games | L1; the rectangle belongs in L1 at strength 0 | Small in code, a colour and a look for each of some 40 places. 0 to 9% of a frame in software |
| **CL4** | Switch "Extra clear", instead of AX6 | engine, 5 games | CL2, CL3, B2 only for leaving out loose things | Middle. 16 languages, a save field |
| **CL5** | Signs without reading: Again becomes Sunfair's two arrows round, 34 px on a phone, the same order in all games; picked-up star gets the ring of its holes | 5 games | U1, or before it as a small mend in each game | Small. Check German and Russian at 320 px |
| **CL6** | Nothing near the board looks like a piece: guest penguins of the party further off, no toy as large as a piece next to the mat, flowers beside the garden in the mist. A rule for B3: what lives in a background never looks like a piece | Penguins, Wind-Ups, Fireflies | CL3, look first: the mist may do | Small |
| **CL7** | The two sums of this report as a check, for one level of each place: share of the edge at 3:1, share of what stands out; in grey too. No game may drop by more than 5 points | engine tools | CL2; joins AX8 | Small, about 5 s a level |

**What changes for the AX packages.**
- **AX5 comes too late in one piece.** It waits for P3, A1 and L1, but its parts belong to the games: ear muffs go into CL1, the tunnel is done in Burrow (then CL2). What is left: small letters, now, and the signs of Fireflies, now. Make those 14 px the smallest and 18 the aim, and give the two halves of a lantern a pattern or a different lightness.
- **AX6 falls short.** Quieter is half of it. The pieces also need a stronger edge, and it need not wait for B2. CL4 takes its place.
- **AX8 partly comes first.** CL7 before IM7, IM8 and any new look, so that nicer does not become less clear. Reflections (IM8) stay in the mist, never beside a piece.
- AX3, AX4 and AX7 stand. The focus ring of AX3 has the same trouble as finding 9: draw it dark and light together.

**Order.** CL1 as soon as P1 is done in Penguins, and AX5's letters and Fireflies' signs. Then L1 with the empty rectangle, CL2 and CL3 in one version and one roll-out with IM3, CL7, CL4, CL5, CL6.

**Done when** (CL2, CL3): in every place at least 40% of the edge reaches 3:1, no level gets worse in colour or grey, pictures at 375x667 and 1024x768 of every place were looked at in colour, grey and blurred, and the test page on an old iPad shows at most 1 ms more on a busy frame, or IM3 has paid for it.
Not every edge can reach 3:1: a yellow toy on a cream mat has its line, not its colour.

## 6. Not checked
- No child, no device, no Safari. Not whether children like the sticker look, or find the hats sooner.
- The mist only on 1024x768, on five levels, with a colour chosen by hand. On a phone the board fills the width and there is little to put in the mist.
- Clip tests with bigger hats, the budgets, the end card, the start screens and the maps. Movement: whether things go too fast to follow is another question.
- Forts and Sunfair were looked at, not measured.
- Other acuities, half a field of view, and combinations with a tired or shaky hand.
