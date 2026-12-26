# The technique: what a critical engine builder sees

Looked into on 2026-12-26: this repository, the plan and [`../improvements.md`](../improvements.md), and `main` of Wind-Ups, Fireflies, Starfish, Penguins and Burrow. Pocket Forts and Sunfair were read, not measured.
Faces and movement are in [`../animals.md`](../animals.md), being clear in [`clarity.md`](clarity.md), the look in [`visual.md`](visual.md), how it feels in [`../game-feel.md`](../game-feel.md). This is about speed, memory, loading, devices, Three.js, tests, and how much room there is for something nicer.

**Where a number comes from** is said each time:
- **iPad**: the one result of the device page so far (Safari 15.6.8, 1.2 million pixels, at 30 pictures a second, so probably in Low Power Mode). Good to 2 ms.
- **worked out**: a sum of ours on those iPad numbers.
- **software**: Chromium on a cloud machine without a graphics chip. Good to compare two ways of drawing, no promise about an iPad.
- **counted**: calls to WebGL, bytes and programs. The same everywhere.

## In short

1. **The base is sound.** No memory leak, few draw calls, quick to start, comes back when the graphics chip is taken away. Nothing has to be rebuilt.
2. **The old iPad is full, and by one thing: pixels.** Triangles, bones, draw calls and memory have room. Anything that covers the whole screen has not.
3. **IM4 is the wrong way round in the plan.** It waits for a measurement and comes late. It should come before anything that makes the picture heavier: a device that jerks along at 35 pictures a second today is never helped.
4. **One mistake here reaches seven games, and no test would see it.** With Three.js 0.188 every figure disappears; all 46 tests of that day stayed green. None of them draws.
5. **Scenery that stands still is worked out again 60 times a second.** Drawn once and kept, it gave 27 to 31% back in three games (software), and may then be as rich as we like.
6. WebGPU, another engine, a newer Three.js now: no.

## 1. The budget: what is there to spend on the old iPad?

At 60 pictures a second there are 16.7 ms, of which about 12 are for drawing. At a steady 30 there are 33.3, of which about 26.

| | ms | |
| --- | --- | --- |
| A busy picture now | **22** | iPad |
| of which per pixel | 16 to 17 | worked out from three sharpnesses: about three quarters |
| of which the same at any sharpness | 5 to 6 | worked out: corners, the shadow map, and the waiting of the measurement itself |
| One look into the shadow map for every pixel | 1.5 | worked out; there are five now |
| Drawing the shadow map | 2.5 | worked out |
| Twelve toys: 39,000 triangles with ink line and shadow, and their pixels | 3 at most | worked out |
| Pip with a shadow of his own, and his pixels | 4 | iPad |
| High quality instead of balanced | +9 | iPad |

An empty picture already took 10 ms there, and part of that is the waiting of the method: a game does not wait. So the 22 ms are an upper limit. The second measurement on the page draws as a game does and will say it better.

**What frees room** (steps do not simply add up)

| | Gives back | From |
| --- | --- | --- |
| IM3, four fixed looks at the shadow | 4 ms | iPad |
| IM4, sharpness ×0.79 | 6 ms before IM3, about 4 after | iPad; worked out |
| EN4, scenery kept | about 2 to 3 ms after IM3 in Burrow, Wind-Ups and Fireflies, hardly anything in Penguins and Starfish | software, carried over to the iPad: **expected** |
| EN2, one material for each kind of mesh | 0.1 to 0.2 ms of our own code on a cloud machine, more on an old processor | software |

So with IM3, EN4 and ×0.79 a busy picture comes to about 12 or 13 ms: **just** 60 a second, with nothing left. At a steady 30 there is 4 ms now, and 10 or more after IM3 and EN4.

**What something nicer may cost**

| Wish | On the old iPad | Why |
| --- | --- | --- |
| Better movement, springs, faces as numbers | **yes, free** | all of our own code is 0.3 to 1.1 ms a picture (software, not slowed down) |
| Rounder animals, twice the triangles for Pip or a guest | **yes** | 12 toys with everything cost 3 ms. Keep a picture under 90,000 triangles; it is 44,000 to 65,000 now (counted) |
| A thicker line, or a second one round the pieces | **yes** | corners, few pixels. Costs draw calls: 19 to 30 now, stay under 60 |
| A painted face (AN1) | **yes on the board** | few pixels. On the start screen Pip is large, and there the ground is a picture already |
| Finishes on pieces: glass, tin, brass | **yes** | few pixels |
| Richer scenery: soft shade in corners, patterns, more plants, mist round the board | **yes with EN4, otherwise no** | kept scenery costs the same however rich it is. A mist that stands still can be painted along |
| Reflections (IM8) | not yet | +9 ms in a heavy trial (iPad). After IM3 and IM4, with a small shader |
| Shadow of 2048, high quality | no | +9 ms |
| Glow, soft focus, shade worked out over the screen (SSAO) | **no** | each is one or more passes over all pixels, and takes the edge smoothing of the canvas away |
| Many see-through layers, large smoke | no | every layer is a full price again. Small sparks are fine |

**The rule for whoever designs a look: spend it on what is small on the screen or stands still.** Say of each new thing how much of the screen it covers. More than a fifth of it, every picture anew: measure it on the page first.

**The wishes of the other reports against this budget.** Several of them say "IM3 pays for it". It pays once: 4 ms, and the old iPad needs those itself to come near 60.

| Fits as it is | Fits once EN4 is there, or painted into the scenery | Spends IM3 a second time |
| --- | --- | --- |
| AN1, AN3 to AN6, CL1, CL2, CL5, CL6, LK1, LK2, LK3, LK7, GF1 to GF6. AN2 by triangles; put four animals on the page first | CL3 (mist), LK4 (pool of light), LK5 (rounder places) | LK6 (sharper): only on a device that holds the pace of its screen with it, decided by IM4. Never on this iPad |

GF1 moves the camera at the end of a level, so kept scenery (EN4) draws the ordinary way for that second. Nobody plays then, so that is fine.

**30 or 60?** The games already draw 30 at rest. A steady 30 with everything on looks calmer than a picture that jumps between 35 and 50. So the order for a slow device: full at 60; ×0.89 and ×0.79 at 60; if that does not hold, **full sharpness at a steady 30**;
only then ×0.63 and "saver". While a finger drags something, 60 matters most, so sharpness goes first there. This is a proposal, to be looked at on the iPad with IM4.

## 2. Pace and automatic quality: a hole

`createFrameWatch` steps down under 26 pictures a second and up above 57. **Between those it does nothing.** The iPad needs about 22 ms for a busy picture, so without Low Power Mode it would swing between 30 and 60 for a whole game, and "automatic" would find that good.
- Judge against the pace of the screen (30, 50, 60, 120), by the slowest 5%. That does not need a result at 60 Hz: the loop measures it on every device itself. The reason in the plan for letting IM4 wait falls away; only its numbers can be tuned later.
- iPhones and iPads give 30 in Low Power Mode ([Motion](https://motion.dev/magazine/when-browsers-throttle-requestanimationframe), [WebKit 168837](https://bugs.webkit.org/show_bug.cgi?id=168837)), and 60 on a 120 Hz screen unless somebody switched that off ([WebKit 173434](https://bugs.webkit.org/show_bug.cgi?id=173434)).
- An Android tablet or a desktop with 120 or 144 Hz draws every picture of the screen: twice the heat and battery, for a puzzle. Draw at most 60. Goes along with IM4.
- `Babylon.js` has the same idea under the name SceneOptimizer: steps, one at a time, with two seconds of measuring in between. PlayCanvas' guidelines name sharpness first, too.

## 3. Memory: no leak, but one large thing kept for nothing

Sixty levels opened after each other in each game (counted; Chromium, 1024x768 @2, balanced).

| | |
| --- | --- |
| Our own data | 8 to 17 MB, grows a few MB because every place that was seen is kept |
| Shapes on the chip | 2 to 8 MB |
| Pictures on the chip | 8 to 11 MB, of which 8 the shadow map; half of that is a colour part that nobody reads |
| Programs | 14 to 29, steady |
| **The canvas of the board**, with its edge smoothing | about 46 MB (worked out: 40 bytes a pixel) |
| **The canvas of the start screen, during the whole game** | **46 to 57 MB** (worked out) |

The start screen has a renderer of its own. On leaving, its canvas goes out of the page but keeps its buffers, in all five games. On an iPad with 2 GB that raises the chance that Safari throws the page away, above all behind another app. (That it ever did is not shown.)
Tried in all five: make that canvas 1x1 on leaving. It goes to 0 MB, and coming back asks for its size again, as `mount()` already does. The start screen was looked at afterwards in all five: it is whole again. That is EN3.

## 4. Our own code: little work, much litter

`board.update` takes 0.3 to 1.1 ms and `render` 0.4 to 0.8 (software, level 60). That is fine. But every picture leaves **132 to 385 KB** of litter: Burrow 385, Penguins 178, Starfish 169, Fireflies 162, Wind-Ups 132. That is 8 to 23 MB a second at 60, and clearing it can cost a picture on an old device. Two sources:
- **One material for three kinds of mesh.** `plainMaterial` hangs on plain, instanced and boned meshes. Three.js then works out 3 to 8 times a picture which program it needs, with a long text each time. One material for each kind: Fireflies 4 to 0, Penguins 3 to 0, Burrow 3 to 0, Starfish 8 to 2, Wind-Ups 7 to 2.
  The same programs and pictures, and the time in `render` a third to half less. That is EN2.
- **Lists made anew in every picture**: the animals and their ways in Burrow, iterators in Penguins. Mend it while moving them in A1 and A3: fill the same list again.

## 5. Loading: leave it

303 to 460 KB of code a game, zipped, plus 144 for Three.js. With a processor six times slower: something on the screen after 0.11 to 0.18 s, the start screen drawn after 0.7 to 1.6 s, the longest block 0.4 to 0.9 s (Wind-Ups the longest). Good for a game.
All 16 languages load at once (133 to 153 KB before zipping). One at a time would save part of that, but they have to be there offline too. Not worth a package; look at it when U1 moves the texts.

## 6. Three.js, WebGPU, other engines

**0.188 breaks our light.** `RE_IndirectSpecular_Physical` lost an argument, our replacement did not, so no figure compiles any more. `installToonShading` looks for a name in the chunk, finds it, and is content.
Tried: leave our replacement for that one out (function and `#define`; the `#undef` stays), as it does nothing. Then 0 of 120 pictures of Pip differ on 0.187, and 0 of 120 between 0.187 and 0.188. Boards were not compared. So that line can go now (EN2), and IM9 is small afterwards.
**Until then nobody raises `three`.**

`improvements.md` said that 0.188 is good for IM2, because `compileAsync` was rewritten. That is true of the WebGPU renderer only; the one we use did not change.

**WebGPU: no.** Its renderer does not take our shaders (`onBeforeCompile`, `ShaderMaterial`), so all would be written again. The download grows by about 90 KB zipped ([guide](https://www.utsubo.com/blog/webgpu-threejs-migration-guide)). It helps with thousands of draw calls, and we have 30. The old iPad never gets it: Safari has it from 26. Three.js goes on with WebGL.
**PlayCanvas (MIT) and Babylon.js (Apache-2.0)** are good and maintained. Moving would mean making seven games again, for a problem we do not have.

## 7. Tests: the largest risk

| | Now | Trouble |
| --- | --- | --- |
| This repository | types, lint, sums | never opens a browser. A shader that does not compile is green |
| `npm run try -- all` | every game with its own checks | by hand, and only when somebody thinks of it |
| `npm run compare` | 120 pictures of Pip | no board, place, light or animal. L1, B1, B2 and A1 change exactly those |
| Browser tests of the five games | Chromium | the target is Safari. Only Sunfair also runs WebKit |
| Pocket Forts | no browser test | a merge publishes it |

That is EN1, and it has to stand **before L1**, or "no pixel changes" cannot be shown for the largest package of the plan.

**Since EN1 (2026-12-26):** the first two rows of the table are mended. A pull request here draws the materials, Pip and the gallery in Chromium and WebKit (`npm run draw`), and `compare` has boards of five games. What the games' own browser tests lack (WebKit, Forts) stays open, for T1.

Also: **the package opens every file** (`"./*.js"`). Whatever a game imports can no longer be moved without breaking it. With each package, write down which files are the door (`fox/index.js` and so on) and let a test in the games' import rules allow only those. It costs an hour now and a week with seven games.

Good, and to keep: games pin a commit, so nothing breaks by itself; the rule of no changed pixel; the test of the taken-away chip in all five games.

## 8. Packages

Ranked by what they give. **None of them changes a look** except where it says so.

| # | Id | What | When | Size and risk |
| --- | --- | --- | --- | --- |
| 1 | **EN1** | Tests that draw | **now, before L1** | middle, only this repository |
| 2 | **IM3, then IM4** | Cheaper shadow, then steps in sharpness against the pace of the screen, at most 60 | right after L1, **before** IM7, IM8 and any new look reaches a game | middle. The largest gain for the old iPad |
| 3 | **EN2** | A light that does not hang on Three.js' arguments; one material for each kind of mesh | in L1 | small |
| 4 | **EN3** | The start screen gives its memory back | in L1 | small |
| 5 | **EN4** | Scenery that stands still is drawn once | after B2: Burrow, Wind-Ups, Fireflies | middle to large. Makes room for rich places |
| 6 | **EN5** | No litter in a picture | with A1 and A3, measured by EN1 | small |
| 7 | IM9 | Three.js 0.188 | last, as planned | small after EN2 |

### EN1 Tests that draw
- On every pull request here: the pages of the gallery, and a page with one of each material (plain, instanced, boned, ink, with and without shadow, all three qualities) open in **Chromium and WebKit**. Any message of a shader that failed, or an empty picture, is red. WebKit on Linux is not an iPad, but it is another reader of the same shaders.
- `compare` also takes pictures of the board: for each of the five games three levels with different places, at a fixed time, balanced and saver, with the start screen. Before against after, 0 differ.
- It counts along, and writes it beside the pictures: draw calls, triangles, programs, new programs while playing (IM2), litter a picture. More than a tenth up: say so in the pull request.
- WebKit in the browser tests of the five games and a first small one for Forts (start, one battle, no errors), with T1. T1 may come before S1 and U1: every later package gets cheaper by it.
- **A roll-out goes to one game first.** Look at it live, then the others. The smallest risk is Penguins for places, Fireflies for Pip. Two or three versions in one roll-out, as the plan already does for IM2, IM3 and IM5.
- Done when: Three.js 0.188 in a branch turns the checks red without EN2, and green with it.

### EN2 The light stands on its own (part of L1)
- Leave out `RE_IndirectSpecular_Toon` and its `#define`. The guard compiles instead of searching for a name: EN1 does that.
- `plainMaterial` becomes a function that gives one material for each kind (`plain`, `instanced`, `boned`), made when asked for. Whoever compares with `=== plainMaterial` has to know: search for it in the games.
- Done when: no picture differs, and setting a program anew happens at most twice a picture, counted.
- **Done 2026-12-26** in 0.3.0, another way: a twin of the material for each kind, only for the draw, so no game changes a call ([`../progress/L1.md`](../progress/L1.md)).

### EN3 Give the memory back (part of L1)
- Leaving the start screen, the shelf, the pool or the hill: `renderer.setSize(1, 1, false)`. Coming back asks for the size again. `close()` of L1 is for good; this is for a while.
- The shadow map without its colour part (4 MB) only if Three.js allows it without tricks.
- 0.3.0 has `rest(renderer)`; a game calls it when it takes L1. The colour part of the shadow map was not looked at.
- Done when: during a level there is one large canvas, counted in all five games, and the start screen is the same after coming back, also after turning the tablet meanwhile.

### EN4 Kept scenery
Tried in all five games. What stands still is drawn twice, once: with all of it in the sun, and with all of it in the shade. After that each picture draws the same shapes with a tiny shader that takes the pixel from one or the other, by the shadow of this moment.
So toys still throw moving shadows, and what stands in front of what stays right.

| Software, level 60, with IM3 in it | Before | After | Pixels that differ by more than 2 of 255 |
| --- | --- | --- | --- |
| Burrow | 102 ms | 70 | 0.35% |
| Wind-Ups | 88 | 62 | 0.63% |
| Fireflies | 75 | 55 | 0.04% |
| Starfish | 111 | 98 | 0.95% |
| Penguins | 50.5 | 47.7 | 0.62% |

IM3 alone is 7 to 15% of that. **Three games gain, two hardly:** the light on Starfish's wall moves, and Penguins' sea is cheap already.
- Costs about two pictures of time when a level opens or the size changes, and 10 MB, which EN3 gives back five times over.
- While the camera moves, the ordinary materials draw. They change back when it rests, so the two must not be told apart.
- Not for what sways, flows, or sets numbers of its own in `onBeforeRender`: a place says what is `still` (B2 leaves room for that word).
- **The gain is not only speed.** What is drawn once may have sixteen looks at the shadow, soft shade in corners and patterns, on the oldest iPad. That is a change of look: pictures to the owner first.
- Done when: the three games have it, less than 1% of the pixels differ by more than 2 of 255 and nobody finds them side by side, turning the tablet and a lost chip are tested, and the device page or a game shows the gain on a real iPad.

### EN5 No litter
- `board.update` and what it calls make no new lists, objects or iterators at rest, and few while moving. Count, do not guess: under 40 KB a picture in each game.
- Start with Burrow's animals (A3) and Penguins (A1).

## 9. What to change in what was planned
- **IM4** no longer waits for a result at 60 Hz, and comes before IM7 and IM8.
- **IM9**: the reason was wrong, the risk was larger than written, and most of it goes away with EN2.
- **IM2** stands. Safari can build shaders beside the page; one took 73 ms on the iPad.
- **CL3** (mist) and the quiet picture touch every pixel of the scenery, 0 to 9% in software. After EN4 they are free where the scenery is kept. Until then IM3 has to pay for them.
- **B1 and B2** are not only moving house: they decide which meshes stand still. Say so for each part of a place.

## 10. Not checked
- One iPad, one measurement, probably slowed down. No Android, no iPhone, no device with 120 Hz. **The budget has to be measured again** with both measurements of the page, Low Power Mode off.
- EN4 has a line on the page (`grond bewaard`); in a real game it was only drawn in software. Not with a moving camera for long, nor on all places.
- WebKit was not run for this report. Memory of the canvases is worked out from their size, not read from a device.
- Turning the tablet was read in the code, where size and layout follow; not tried on a device. Low memory was not provoked.
- Forts and Sunfair were not measured.
