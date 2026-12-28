# Pip and the animals: what a critical animator sees

Looked at on 2026-12-26: the start screens and levels of Wind-Ups, Fireflies, Starfish, Penguins and Burrow (`main` of that day) at 375x667 and 1024x768, and every figure close up, picture by picture.
Speed, shadows and water are in [`improvements.md`](improvements.md), contrast and input in [`accessibility.md`](accessibility.md). This is about faces, shapes and movement.

**The verdict.** The big movements are good: they are built on how the real animal moves, and that shows. What lags behind is everything a child looks at first: the face, the eyes, and the moments in which nothing happens.
Pip has one expression. Burrow's animals look like stacked balls, and nobody would think that they come from the same makers as the animals of Starfish.

## In short

Ordered by what a child would notice.

| Id | What | After | Look changes | Gain | Cost and risk |
| --- | --- | --- | --- | --- | --- |
| **AN1** | Pip gets a painted face and a rounder shape | P3 | **yes** | he laughs, doubts, gets sleepy and blinks like an animal; smooth at any size, in every game | measured in software: +12% of a picture with Pip and a floor; +50 KB. Middle |
| **AN2** | Animals of one skin, with eyes like Pip's own | A3 | **yes, Burrow** | no more seams, loose legs and glasses; one family with Pip | measured in software: +20% for four animals close up; about 14 KB an animal. Middle to large |
| **AN3** | Loose parts follow, for every animal; IM6 goes along | A1, A3 | a little | ears and tails sway on instead of stopping dead | measured: nothing. Small, but the clip test has to know it |
| **AN4** | Life while nothing happens, and an answer to a tap | AN1 | **yes** | they breathe, look about, and notice the child | estimated: nothing. Small |
| **AN5** | Friendly penguins from above | A1 | **yes, Penguins** | the pieces of the board stop frowning | estimated: nothing. Small |
| **AN6** | The flat Pip on a button is the same Pip | AN1 | **yes, all games** | one character instead of two | none. Small |

AN1 to AN4 were tried in a copy. The owner chose all six on 2026-12-26; the order is in section 5c of [`plan.md`](plan.md). Of AN5 and AN6 only the fault was seen; there is no trial. AN5 is built in Penguins (merged there as `f1c2e8c`).

**A1 is built** ([`progress/A1.md`](progress/A1.md)), and of A3 the hedgehog ([`progress/A3.md`](progress/A3.md)). What the rig had to leave room for is in "What A1, A2 and A3 have to leave room for", with what of it is there now.

## How the numbers were made
The figures in a small scene with floor, light and shadow, 1024x768, quality "balanced", drawn by the processor (SwiftShader) on a cloud machine. Old and new took turns, median per picture.

| | Now | Trial | |
| --- | --- | --- | --- |
| Pip and a floor | 34.9 ms | 39.0 ms | +12% |
| Pip: triangles (skin and ink line), draw calls | 6,320, 2 | 12,496, 3 | |
| Pip: working out his movement | 0.7 ms | 0.6 ms | the same |
| Four animals and a floor | 34.0 ms | 40.8 ms | +20%; with twice the triangles +29% |
| Four animals: triangles, draw calls | 4,774, 2 | 13,686, 2 | |
| Four animals: working out their movement | 0.5 ms | 0.4 ms | the same |
| Download, zipped: Pip's skin | 62 KB | 112 KB | |
| Download, zipped: eleven animals | made on the device | 152 KB | about 14 KB each |

**These are not iPad numbers.** A processor pays more for a triangle than a graphics chip does, so the share is probably smaller there. That is an expectation. On the iPad of [`improvements.md`](improvements.md) Pip himself takes about 4 of 19 ms, and a busy picture has 11 ms left at 30 pictures a second.
So AN1 and AN2 each add a line to the device page (IM1) before the owner's iPad gets them in a game.

## What was seen
Ranked by how much a child sees of it.

1. **Pip's blink.** Every two to five seconds two orange lumps with a black stripe pop over his eyes. In all games. Half shut they look cross.
2. **Pip's face never changes.** The same eyes and brows for joy, sorrow and thinking. His smile is an edge of the ink line, there by accident. While he talks his mouth hardly moves.
3. **Burrow's animals are stacked balls.** Seams across the back, legs like loose cylinders, a tail like a stack of coins. The eyes are small black beads; the mole seems to wear six-sided glasses.
4. **Corners.** Eyes with corners, a six-sided light spot, splinters in the ears, blush like a button. On the start screen of a tablet Pip is up to 600 px tall and all of it shows, also in "high". Wind-Ups is the worst.
5. **Standing still is standing still.** In 2.4 seconds twelve pictures look the same. He breathes, but by 2%, which nobody sees.
6. **Ears and tails stop dead.** Burrow's rabbit after a leap: the angle of the ears goes −1.13, −0.78, −0.28, 0.00 and stays 0.00. Real ears swing past and come back.
7. **Nobody feels a tap.** A tap on Pip opens help in four games and he does not look up. In Wind-Ups he cheers, and Burrow's animals wave: that is the way.
8. **Penguins look angry from above,** which is how one sees them during the whole game: the white patches make a frowning V over the eyes. Three guests have red or orange rings round the eyes and look stern. _Fixed in Penguins `2b0cb4a` (AN5)._
9. **The Pip on the help button is somebody else:** square, dots for eyes, more a dog than a fox.
10. **Pip covers a penguin** in the lower left corner of some Penguins levels, hat and all, on a tablet. _Fixed in Penguins `2b0cb4a` (AN5): where he holds a floe he stands further from the ice, and a test there lays both drawings on the screen._

**Good, and to keep:** Pip's leap and play bow, his pointing, paws that stay where they stand; the dive, the slide on the belly and the leaning of the penguins; the gaits and leaps of Burrow; and the starfish and octopus of Starfish. Those two
have large white eyes with a pupil and a light spot, a drawn smile and a round body. **They are the measure for everybody else.** Forts' troops are tiny on the screen and have a style of their own: leave them.

## The packages

### AN1 Pip's face
**In the engine since 0.9.0;** the games get it in the roll-out. Built: the painted face, his own eyes made rounder, the rounder skin (25,800 triangles with the ink line in "high", 12,600 in "balanced", 2,400 in "saver"). Half-shut eyes are lowered by a lid that is higher towards his nose, so that they read as sleepy. The yawn opens less far out. **Not mended:** the faint arc of ink on his chin. Every way tried to take the ink off the root of the muzzle left jagged scraps. The lids are one number for both eyes.
The face is drawn by his material, per pixel, in the space of his head: shut and glad eyes, brows, blush and mouth. The lumps for lid and blush go; **his open eyes stay the shapes they are** (see below). What it does are numbers: `lid` left and right, `joy`, `worry`, `wide`, `brow`, `smile`, `mouth` and where he looks.
It takes the light, the shade and the shadow of the scene like the rest of him, is sharp at any size, and needs no picture to download. One extra draw call: head, muzzle, nose and mouth become a part of the skin with a material of its own.
- **Blink:** quick shut, slower open, 7 to 9 pictures at 30 a second, and all the way shut. Researchers let people compare blinks; that won.
- **Faces for the moods he has:** arcs for eyes when he cheers, one brow up when he thinks, lids at half when he is sleepy, wide eyes at a surprise.
- **Rounder skin,** made by the present tool with other numbers: about 5,600 triangles in "high", 3,200 in "balanced", "saver" as it is.
- **His open eyes are the original ones.** The first trial painted them: a dark ring, a brown pupil, two light spots, larger and further apart. The owner found them too large, then their place better in the original, then the original eyes better altogether, and the rest of the new face better than the old one.
  **Chosen on 2026-12-26: the eyes of today, same shape, size, place and single light spot, only rounder** (`seg: d.eye`). No ring, no second spot, no swelling under them. All else of the new face stays: mouth, brows, blush, ears.
  How the trial does it now: the whites hang on the bone `lids`, the pupils on `gaze`, and both bones are squashed from the middle of the eye when he shuts them. Under 0.14 they are gone and the painted stroke or arch takes over. Glad eyes are open or an arch, never half shut: that looks sleepy.
  The eyes of Burrow's animals (AN2) follow this Pip, not the first trial: show them to the owner first.
- **To mend from the trial:** half-shut must read as sleepy, not cross; the mouth of a yawn sticks out; a faint arc of ink on the chin; small scraps of ink where the legs meet the chest.
- **To mind:** `skin.material` becomes a list of two. Whoever swaps or clones it (Wind-Ups' key, Starfish' helmet, warm, `dispose`) has to know. `onBeforeCompile` stacks on the toon light, so `customProgramCacheKey` has to name both.
- Look changes in every game, so one version, one roll-out. Every place where Pip stands gets a picture before and after, also in grey.
- **Done when:** each mood is told from his face alone at the size of a phone, by somebody who does not know which it is; no picture of a blink looks cross; "saver" and calm mode have the same faces; the device page shows less than 1 ms for it, or the owner decides; `npm run try -- all` is green.

### AN2 One skin for every animal
The balls stay the drawing of an animal. A tool joins them to one soft skin, as `tools/pip-fox` does with Pip's: each ball becomes an egg in a field of distances, neighbours run into each other, the weights of the joints are smoothed over the join. The outcome is a file of numbers next to the animal. The gaits, poses and joints stay as they are.
The trial paints the eyes in the material, in the style of Pip's first trial. That style is no longer wanted: they take the look of Pip's own eyes (AN1), dark pupil, white rim, one light spot, and are shown first. In the trial all animals still share one mesh: four numbers for each animal go in as a uniform.
- Tried on eleven of Burrow at 1,300 triangles each, now 570 to 2,430. Twice as many could not be told from it at playing size and cost 9% more.
- An animal that has to be seen from close by, on a start screen, may take the finer one. "Saver" keeps a coarse one.
- Say which parts must not run together (`apart`): the front paws of the squirrel grew to its hind feet.
- Make one set after another: rabbit, mole, squirrel, mouse; then hedgehog and badger; then bird, bat, toad and otter, where wings and webbed feet need care.
- **To mend from the trial:** a faint disc round eyes that are shut or glad; cream of the hedgehog's belly on its spines; the mouse looks grumpy with half-shut eyes; the claws of the mole became too soft to dig with.
- `npm run clip` goes on measuring the balls. Joining puts the skin a little outside them (between two balls at most a quarter of the join, 0.011 for a body), so measure the skin once and raise the balls by that much, never the limits.
- Fireflies' hedgehog (A4) is then the better one by itself. Asleep and awake from above is the test there; these eyes help with that.
- **Built in 0.18.0** ([`progress/R7.md`](progress/R7.md), how-to "A game draws an animal of one piece"). A game asks kind by kind with `skinned(kind, data)`; nothing changes for one that does not. The eyes are Pip's: a white dome, the bead it had as the pupil, the light spot, and a stroke when shut. The joints kept rigid are the eyes, nose, ears, lids and whatever a kind names in `apart` (the shelduck's wings). A skin adds no triangles: it takes the room the balls had. On Battery saver the animals stay stacked, and a game may keep a kind stacked. The balls of a game had to grow by a few millimetres in places.
- **Done when:** no seam or loose leg in any pose, in a row of pictures of every gait; who is who in grey at the size of a phone, at least as well as before; `npm run clip` green, limits untouched; the device page has a line with four animals.

### AN3 Loose parts follow
Ears, tail, head and belly hang on small springs over the pose. What pushes them: the speed up and down, the speed forward, the turning of the body, and that the pose itself moves. They swing past and settle within about half a second.
In the trial the rabbit's ears go to +0.30, back to −0.13, and rest.
- **Exact steps.** A damped spring has a closed formula, so a step is right at any length and cannot blow up. With steps of 1/60 a leap is the same at 30 and 60 pictures. This replaces the way IM6 wanted to do it, and IM6 (Pip's springs, one set of sums) goes along here. _IM6 went first, on its own (0.12.0): for Pip the difference came from what ran once a picture, not from the springs, so he takes fixed steps ([`progress/IM6.md`](progress/IM6.md)). The formula is for the loose parts of AN3._
- Every part has a most, and `npm run clip` measures with the parts at their most. In a tunnel or a row the most is smaller. That is an argument of the pose.
- Calm mode: off, and at rest at once. A pose that is set (`dt` 0) keeps the swing; it does not start it again.
- **Built in 0.18.0** (`creatures/loose.js`): the pose says how much, `pose.loose`, 0 to 1, and nothing swings without it. The springs run on the exact formula. Ears flop back far and barely stand up further, side to side only a little, the body squashes only a hair: the balls of Burrow left no more room. The tails got a touch more damping than first tried, to be still within 0.7 s.
- **Done when:** ears, tail and belly of all animals pass their rest once and are still within 0.7 s; a leap differs less than 0.02 between 30 and 240 pictures (from IM6); `npm run clip` green with limits untouched.

### AN4 Alive, and they notice you
**For Pip: in the engine since 0.9.0** (`fox/life.js`, `fox/touch.js`, `poke` and `hush`), with the larger wave. A game has to call `poke` and `hush` before a child sees those two. The animals wait for A1.
- **Breathing one can see:** chest 4 to 5% instead of 2%, slower when sleepy.
- **Something small now and then:** a look aside, an ear that turns, the tip of the tail, weight on the other leg. One at a time, never on the beat, never two animals at once, and at rest while the child holds a piece. From a random source with a seed, as everything here.
- **A tap is felt.** The one that is tapped looks at the finger first, for a moment, then answers: ears up, a small squash, a glad face; on the side it was touched. Then the thing the tap does today, such as help, without waiting for it. Many taps give three different answers in turn, not a pile of them.
- **The wave** is small and the paw passes the tail. Make it larger, with the shoulder in it. Not in the trial yet.
- Calm mode: breathing and blinking only, and a face that answers a tap.
- **Done when:** in ten seconds of doing nothing at least three things can be named, and none asks for attention while a child is thinking; no answer delays what the tap does; nothing moves in calm mode but the breath and the face.

### AN5 Friendly penguins from above
- The white patches over the eyes turn: outer end lower or round, so the V is gone. The eyes 20 to 30% larger from above, with a light spot. The macaroni, king and gentoo keep the colour of their kind in the crest, cheek and beak; the ring round the eye gets softer.
- The place of Pip on a tablet moves so that he covers no penguin, in no level. That is a sum, so make it a test. The hats must read as well as now, in grey.
- Belongs in the game (A1 brings the rig, the penguins stay in Penguins).
- **Done when:** pictures of a full board old beside new at 375x667 go to the owner; the clip test is green.

### AN6 One Pip
**In the engine since 0.9.0** (`ui/pip-face/pip-face.js`); the games take it in their own time. Looked at beside the 3D Pip at 24 and 48 px, in colour and grey.
The flat Pip on the help button, and wherever else he is drawn, comes from the 3D Pip of AN1: his head from the front, as a small drawing with few colours that is still a fox at 24 px. One file in the engine instead of one in each game; the games take it with U1 or in the roll-out of AN1. Forts keeps its own.
- **Done when:** at 24 px, in grey, next to the 3D Pip, it is the same animal.

## What A1, A2 and A3 have to leave room for
All of it at its old value, so that moving in changes no pixel.
- **The drawing goes along with the shape.** A part keeps what it was made from (place, radii, turn, colours, joint), not only its finished triangles. AN2 makes the skin from that.
  _There since A1: `userData.made` on every shape of `look/geo.js`; the joint is the part it is in. A shape that is moved after it was made keeps the old place._
- **An animal may bring ready-made numbers** in place of parts, with up to four joints for each corner. Burrow's corners follow one joint, those of a penguin two.
  _There since A1: a shape that brings `skinIndex` and `skinWeight` keeps them._
- **A face is numbers in the pose:** `lid`, `joy`, `worry`, `wide`, `smile`, `lookX`, `lookY`. A kind that has no use for one ignores it. The rig hands them on; the kind draws them.
  _For A3: in the rig of A1 the numbers of a pose stay inside the kind. In `animals.js` the numbers are the drawing's, between `shape` and `bend`, so AN2 reads them there._
- **One place after the pose and before the joints** where something can be laid over the numbers. AN3 goes there. It gets the time since the last picture, the speed of the whole animal and calm.
  _There since A1: the `overlay` of `createRigged`. A kind has to call `lay(numbers)` between its pose and its bones, and no kind does yet._
- **A number for each animal in the shared mesh,** so that a material can look up what belongs to it.
  _For A3: the rig of A1 has one animal in a mesh. `animals.js` has many; `copy` there is where each corner would get its animal's number (AN2)._
- **`poke(id, side)`** beside `set` and `update`, doing nothing for now.
  _There since A1 as `poke(side)` of one animal, and since A3 as `poke(id, side)` of `createAnimals`._
- **A "most" for each part that hangs loose,** which the clip test can read.
  _There since A1 as `most` of a part. Nothing gives or reads it yet._
- A2: the arms of Starfish and the water already work in this way. Its chains take the same exact step, but not the same version: compare before and after.

## Order
P3, AN1 with AN6, AN4 for Pip, then A1, AN5, A3, AN3, AN2, AN4 for the animals. A4 may come before AN2. One at a time in `src/fox`. AN1 needs nothing of A1, and it is the change that every child sees in every game, so it goes first.
AX5 (figures that stand out) and AN2 touch the mole and the otter: do them in one version.

## Looked at outside

| What | Licence | We take |
| --- | --- | --- |
| [Spring roll call](https://theorangeduck.com/page/spring-roll-call): exact damped springs | not stated for the code | the formula, written ourselves (AN3) |
| [Modeling and animating eye blinks](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf) | paper | the pace of a blink (AN1) |
| [Characters for children of different ages](https://la.disneyresearch.com/wp-content/uploads/Designing-Animated-Characters-for-Children-of-Different-Ages-Paper.pdf) | paper | no giant heads (AN1) |
| [Animal Crossing's villagers](https://www.siliconera.com/nintendo-on-how-animal-crossing-new-horizons-lovable-villagers-were-created/), its makers | article | one set of faces for all kinds; a pause to look before the answer (AN2, AN4) |
| [Pokémon-Amie](https://bulbapedia.bulbagarden.net/wiki/Pokemon_Amie) | article | another answer for another place (AN4) |
| [wiggle](https://www.npmjs.com/package/wiggle) 0.0.17, [three-skeletor](https://www.npmjs.com/package/three-skeletor), [ossos](https://www.npmjs.com/package/ossos) | MIT | nothing. Loose bones, last changed long ago or far larger than the 40 lines we need |
| [three-vrm-springbone](https://www.npmjs.com/package/@pixiv/three-vrm-springbone) 3.7.0 | MIT | nothing. Only for VRM figures, 588 KB |
| [Quaternius' animals](https://quaternius.itch.io/lowpoly-animated-animals) | CC0 | nothing. Another style, and this repository takes no downloaded models |

**No new dependency is needed.** The skin comes from our own tool, the face and the springs are small files of our own.

**Not proposed:** textures for faces (soft at 600 px, one for each animal, more to download); morph targets for faces (one large set of corners for each expression); fur shells (each layer paints the same pixels again, and pixels are what costs); recorded movement; larger heads.

## The code of the trial
[`reference/figures/`](reference/figures/README.md): the painted face, the skin tool, the springs, and the changes to Pip and to Burrow's figures. To start from, not to copy as it is.

## Not checked
- No real iPad or phone, and not Safari. The trial ran in Chromium only.
- No child. Which face is which was judged by the maker of the trial, and that is not a test.
- `npm run verify` and `npm run clip` did not run on the trial figures. The skin in tight places (tunnels, curled up, asleep) was looked at in a few poses only.
- Fireflies was seen on its start screen and in single pictures, not in a film of play. Sunfair and its visitors not at all.
