# Do the games look good? A critical look at the pictures

Looked into on 2026-12-26 on copies of `main` of the five 3D games, Pocket Forts, and the start screen of Sunfair's `develop`, at 375x667, 768x1024 and 1024x768: start, map, rewards, settings and seven levels a game.
It is about shape, colour, composition, light, places, screens, and how alike the games look. Faces and movement are in [`../animals.md`](../animals.md), what a child sees at once in [`clarity.md`](clarity.md), speed, shadows and water in [`../improvements.md`](../improvements.md).

**Nothing here was seen on a real device or in Safari, or by a child.** The pictures are Chromium drawn by the processor. The order below is a judgement; the costs are measured.

## The verdict

The places are lovely and the figures have a style of their own. Still the games do not look as good as their parts, for three reasons that have nothing to do with more effects:
1. **The heroes are small, and everything round them is as loud as they are.** On a tablet Penguins fill 3% of the screen.
2. **Fireflies is a game about light in which nothing shines.** Grey insects in a ring that is brighter than they are, lanterns the colour of mud.
3. **Between two levels the beauty is gone.** The map is a flat green panel with dots and clip art, while the same game holds seven painted landscapes.

Most of what helps costs nothing in a frame, because it is a choice of colour or framing and not more drawing.

## What keeps them from looking really good

Ordered by what a child would notice.

| # | Seen | Where | Tried | Package |
| --- | --- | --- | --- | --- |
| 1 | The board is a stamp in a big empty sea | Penguins on a tablet | yes: 45% bigger | CL1 |
| 2 | Lights that do not glow, dull lanterns, a garden as bright as the lights | Fireflies | yes | LK1 |
| 3 | Maps are flat tiles with dots, a small panel between dull margins, signs in another style than the game | the five 3D games; Wind-Ups' rooms too | yes, in Burrow | LK2. Fixed 2026-12-28 for the four maps with a path ([`../progress/R6.md`](../progress/R6.md)); the rooms of Wind-Ups are as they were |
| 4 | One teal line round everything. On orange, pink and yellow it looks like dirt, most on small figures: hedgehog, hats, stars | all five | yes | LK3 |
| 5 | The side in the shade turns grey instead of a deeper version of its own colour | all five | yes | LK3 |
| 6 | Corners and edges of the picture ask as much attention as the board | Fireflies, Starfish, Burrow. Wind-Ups has a pool of light already (`rooms/light.js`) and is better for it | yes | LK4 |
| 7 | Mushrooms, umbrellas and bushes with 8 to 11 sides beside smooth figures | all, most where scenery is large | yes | LK5 |
| 8 | Soft picture on a sharp tablet: "balanced" draws 1265x949 on a screen of 2048x1536, 38% of the pixels | all | no | LK6 |
| 9 | The family is not one family, see section 4 | all | the fox only | LK7 |
| 10 | Every place throws the same purple light from below (`#7d70a8`), on snow, sand and grass alike | all | no | with LK3 |
| 11 | The hard shadow of a star is a second star | Starfish | no | with IM3 |

**What is right and should stay.** The start screens of Penguins and Fireflies, Burrow's landscapes, Wind-Ups' mats, the quiet island with big numbers of Forts. The shape of the figures, the font, the cream buttons with a thick edge.
The toon light itself is good. It needs better colour, not another technique.

## 2. What was tried, and what it costs

Percentages of one frame of level 60, "balanced", 1024x768, drawn by the processor; the same picture measured twice differs up to 1%. **Not milliseconds of an iPad.**

| | Wind-Ups | Fireflies | Starfish | Penguins | Burrow |
| --- | --- | --- | --- | --- | --- |
| Line in the figure's own colour | 0 | 0 | 0 | -1 | +1 |
| ... and the shade in its own colour | 0 | -2 | +3 | -2 | -1 |
| Everything together | +7 | +11 | +11 | +13 | +3 |

What "everything" is made of: rounder shapes +8% in Fireflies, coming nearer +11% in Penguins (more ice on the screen), glow +1%. Rounding *everything* takes Wind-Ups from 53,000 to 94,000 triangles and Fireflies from 44,000 to 82,000, over the budgets of their tests. So LK5 rounds only what is large and has a visible corner.
IM3 gives back 7 to 15% of a frame, and 4 of 22 ms on the old iPad. It should come first, but it pays only once: on the old iPad those 4 ms are needed to run evenly ([`technique.md`](technique.md)). What covers the whole screen (LK4 as a uniform, LK5, LK6) therefore waits for scenery that is drawn once (EN4).

**Line.** The hull takes the vertex colour of the figure, 1.5 times as saturated, brought to the darkness that the ink has today (luminance 0.055) and mixed with a third of the ink. So it is as dark as before and only its hue changes: contrast does not drop.
**Shade.** In the soft band between light and dark, colour is pushed away from its own grey (0.55 of the distance); the light from below uses a colour 1.35 times as saturated. No extra lookup, a few sums a pixel.
**Glow.** Paler insects 1.22 times as large, a larger pool of light under each, a ring that is less loud than the insect, a darker and bluer garden, and IM7's glass with two real halves for the lanterns.
**Pool of light.** Baked once into the corners of the scenery while loading: 4 to 35 ms for 20,000 to 40,000 corners, nothing in a frame. In day places the surroundings get paler, at night darker. Burrow and Starfish keep their mood; it takes a hand-picked setting for each place.
**Map.** The game's own 3D places without their sky, saved as pictures with a see-through top (seven pictures, 245 KB as WebP) and laid over each other like hills, full width, the path across them, the real Pip at the place where you are. No 3D while the map is open, so it is cheap on every device.
On a phone the pictures must be wider than the screen, or a strip of plain colour shows between two places.

**In grey and colour blind** (complete protan, deutan and tritan, Machado 2009; Fireflies, Penguins, Burrow, Starfish, before and after side by side). Nothing became harder to tell apart. Fireflies gains most: in grey the two lights now stand out and the garden does not.
Not solved by it: the halves of a lantern are still alike in grey (AX5), the hats of Penguins are three olives (CL1), Burrow's bat stays dark on dark (BD1, CL2).

## 3. Where this meets the other audits

- **The line.** [`clarity.md`](clarity.md) asks for a line that suits the floor: darker and thicker on light floors, a light edge on dark ones (CL2). This asks for the hue of the figure. They fit: *hue from the figure, darkness and thickness from the floor*. The light edge stays cream. One package, one shader.
- **Surroundings.** Its mist (CL3) and the pool of light here are the same wish. Bake what does not move into the corners, for nothing; use the uniform only for what moves or shares a mesh with the board. Paler by day, darker at night: a pale mist would put out the night of Fireflies.
- **Fresher colours** reach the scenery too, which would make it louder. So LK3 and LK4 come in one version, never LK3 alone.
- **IM7** (glass in Fireflies, chosen) becomes part of LK1, so that Fireflies changes its look once. Starfish's fresher colours of IM7 and LK3 do the same job: choose the tone curve with LK3 on, or it gets too sweet.
- **AN1** changes Pip's head. LK2 and LK7 need his picture, so they are made by a script from the figure itself, and come after it.

## 4. One family

| | Now | Better |
| --- | --- | --- |
| The fox on buttons and maps | A flat drawing with a square muzzle; not the animal on the board | The real Pip as a small picture, made from the figure (about 10 KB). Same as AN6 |
| Title | White with a thick edge in four games, dark letters in Wind-Ups; Penguins' flags run through theirs | One way of drawing it, own colours; nothing in front of it |
| Way to the levels | "Rooms" beside "Map" | One place and one sign. The words may differ |
| Buttons beside the board | Start over, Again or Wipe; Step back above it or below it; Help as a button, a question mark or not at all | One order, one set of signs. Same as CL5 |
| Pip on the start screen | From a third of the height to a few millimetres (Burrow) | Pip is the face of the series: never smaller than the Play button |
| Starfish's start screen | Dull purple-grey, the lower third empty, Pip floating | The colours of its first place, Pip on the sand |

## 5. Packages

All change the look: pictures before and after go to the owner first. The combined order of all five reviews is in section 5c of [`../plan.md`](../plan.md); where it differs, that counts.

| Id | What | Where | After | Cost |
| --- | --- | --- | --- | --- |
| **LK1** | Fireflies that shine: insects, pools, quieter ring, night garden, glass lanterns (takes over IM7 there) with a pattern in each half (AX5) | Fireflies | P1, L1 | Small. +1% of a frame, +8% if its mushrooms are rounded too |
| **LK2** | Maps made of the real places, full width, with the real Pip. A script takes the pictures; path and stops stay as they are | engine (script, CSS), 5 games. Burrow first | U1 for the shared part; Burrow can go before it | Middle. About 250 KB a game, loaded with the map and kept offline. No frame cost |
| **LK3** | Line and shade in the figure's own colour, with CL2 | engine, 5 games | L1, IM3 | Small in code. 0 to 2% of a frame. Every place has to be looked at |
| **LK4** | Pool of light on the board, baked, with CL3 | engine, 4 games | L1; same version as LK3 | Small in code, a setting for each of some 40 places. 0% baked, 0 to 9% as a uniform |
| **LK5** | Large scenery rounder, inside the triangle budgets of today | engine presets, 5 games | B1 | Small. At most +8%, less when only what is large is done. Not the toys of Wind-Ups: the owner left those as they are |
| **LK6** | Sharper on devices that can: with what IM3 saves, and never on one that is slow | engine | IM3, IM4, numbers of IM1 | Small in code, the most expensive in pixels: 1.25 times as sharp is 56% more of them. Estimated, not tried |
| **LK7** | One family: section 4 | engine, 5 games | U1, AN1 | Small a game. 16 languages where a word changes |

Added with R9 ([`../progress/R9.md`](../progress/R9.md)): LK6 is built, as a step between Balanced and High. LK5 is made in Fireflies and Burrow; Wind-Ups has no room for it on Balanced, and Starfish and Penguins have nothing large that it would help.

**Done when:** pictures of every place at 375x667 and 1024x768, before and after, also in grey; `npm run compare` shows that only what was meant to change did; no game gets slower on an old iPad than it was before IM3; the clarity sums (CL7) do not drop.

## 6. Dropped
- Bloom, depth of field, ambient occlusion on the screen: each reads the whole picture again, on a device where a frame already takes 22 ms. The glow in Fireflies is painted, and good enough.
- Textures of felt or wood on the figures: at the size of a figure on the board you do not see them, and they are downloads.
- Another style (flat, pixels, realistic). The soft toy is the face of the series.
- Rounder toys in Wind-Ups: decided before.

## 7. Not checked
- A real iPad, Safari, a child. The trials were not put through the games' own tests.
- Sunfair's park from close by, and the map of any game but Burrow.
- All 40 places with LK3 and LK4 on: 13 levels in five games were looked at.
- LK6, the light from below for each place, and the star shadows are ideas, not trials.
