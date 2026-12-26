# The technique: what a critical engine builder sees

Looked into on 2026-12-26: this repository, the plan and [`../improvements.md`](../improvements.md), and `main` of Wind-Ups, Fireflies, Starfish, Penguins and Burrow. Pocket Forts and Sunfair were read, not measured.
Faces and movement are in [`../animals.md`](../animals.md), being clear in [`clarity.md`](clarity.md), the look in [`visual.md`](visual.md), how it feels in [`../game-feel.md`](../game-feel.md). This is about speed, memory, loading, devices, Three.js, tests, and how much room there is for something nicer.

**Where a number comes from** is said each time:
- **iPad**: the two results of the device page (Safari 15.6.8, 1.2 million pixels; the first on a screen at 30 pictures a second, the second at 60). Good to 1 to 2 ms. Section 1 was worked out again after the second one, on the same day.
- **worked out**: a sum of ours on those iPad numbers.
- **software**: Chromium on a cloud machine without a graphics chip. Good to compare two ways of drawing, no promise about an iPad.
- **counted**: calls to WebGL, bytes and programs. The same everywhere.

## In short

1. **The base is sound.** No memory leak, few draw calls, quick to start, comes back when the graphics chip is taken away. Nothing has to be rebuilt.
2. **The old iPad is full, and by one thing: pixels.** Above all by the light and the shadow that are worked out for each of them. Triangles, figures, draw calls, memory and one simple see-through layer have room. It draws a busy picture about 37 times a second, so it should hold a steady 30, with everything on.
3. **IM4 is the wrong way round in the plan.** It waits for a measurement and comes late. It should come before anything that makes the picture heavier: a device that jerks along at 35 pictures a second today is never helped.
4. **One mistake here reaches seven games, and no test would see it.** With Three.js 0.188 every figure disappears; all 46 tests of that day stayed green. None of them draws.
5. **Scenery that stands still is worked out again 60 times a second.** Drawn once and kept, it gave 27 to 31% back in three games (software). **On the iPad it gave no more than IM3 alone**, so it is not built until a trial there says otherwise.
6. WebGPU, another engine, a newer Three.js now: no.

## 1. The budget: what is there to spend on the old iPad?

**The number that counts: 27 ms for each picture of the screen**, drawn as a game does, with the floor, Pip and twelve toys: some 37 pictures a second, unevenly. (Second measurement, 60 Hz. A level of a game is not this scene, but about as heavy.)

| | ms | |
| --- | --- | --- |
| One busy picture for each picture of the screen | **27** | iPad |
| of which drawing it | about 12.5 | iPad, in two ways: each picture more in one go adds 14 and 11; and 22 with waiting, less 9.5 for an empty one |
| of which everything round it: our own code, putting it on the screen, missing a beat | about 14 | what is left. An empty picture with waiting already takes 9.5 |
| Of the drawing: five looks into the shadow map, instead of four fixed ones | 4 | iPad, first measurement |
| Drawing the shadow map | 2.6 | iPad |
| A thousand triangles more | 0.02 | iPad: 117,000 more cost 2 ms |
| A draw call more | 0.01 | iPad: 324 more cost 3 ms |
| A whole Pip more, waving, with ink line and shadow | 0.5 | iPad: seven cost 3.7 |
| One texture on the ground, or one see-through layer over the whole screen | not to be seen, so under 1 | iPad |
| High quality instead of balanced; a mirror of twelve toys | +9 each | iPad, first measurement |
| Our own code and Three.js | 5 at most | iPad. Partly waiting for the chip, so the page now counts it apart |

**"27 for one, 60 for six": why is one so dear?** A picture on the screen has a fixed price beside the drawing. The browser puts it on the page, and the next beat of the screen has to be waited for. Probably the chip also runs slower while it has little to do.
With more pictures in one go that price is shared, so 1, 2 and 3 grow by 14 and 11 ms. From 4 on (59) to 6 (60) hardly anything is added. That cannot be the drawing. Most likely a queue forms, and the page took the middle of times that go long, short, long.
So read nothing into 4 and 6. The page now gives the mean, and measures one picture again at the end. Which part of the fixed price is what, was not measured, and the 27 is a middle value too: take 2 or 3 ms either way.

**60 is out of reach there by this sum; a steady 30 is not.** Sharpness and IM3 only make the 12.5 smaller. IM3 leaves 8.5, ×0.79 then about 5.5: together **20 ms, where 16.7 is needed**. Even ×0.63 stays at some 18. So making the picture soft for the sake of 60 would cost its look and not get there.
At 30 there are 33.3 ms. Keep 4 free for the slowest pictures:

| Room at a steady 30, full sharpness | ms |
| --- | --- |
| Now | about 2 |
| After IM3 | **about 6** |

**What something nicer may cost**

| Wish | On the old iPad | Why |
| --- | --- | --- |
| Better movement, springs, faces as numbers | **yes** | a whole waving Pip costs 0.5 ms |
| Rounder figures: twice the triangles for Pip (AN1), four animals of one skin (AN2) | **yes, 0.1 to 0.2 ms each** | triangles |
| A painted face (AN1) | **yes** | few pixels on the board. Put it on the page large, as on the start screen: a face per pixel was not measured |
| A thicker line, or a second one round the pieces (CL2) | **yes, about 0.3 ms** | 8 draw calls, 11,000 triangles |
| Mist round the board, a pool of light (CL3, LK4) | **yes, under 1 ms** | one simple layer over everything could not be told from none. A few sums in the shader of the scenery are no dearer |
| Rounder and fuller scenery (LK5) | **yes, under 1 ms** | 40,000 triangles more |
| Finishes on pieces: glass, tin, brass | **yes** | few pixels |
| Reflections (IM8) | only a light one, **3 ms at most** | +9 ms in a heavy trial. Off until the light one is measured |
| Another look into the shadow map, or a second lamp, over the whole screen | no | about 1.5 ms for each look |
| Shadow of 2048, high quality, sharper (LK6) | no | +9 ms |
| Glow, soft focus, shade worked out over the screen (SSAO) | **no** | they read the whole picture back, more than once, and take the edge smoothing of the canvas away. Not measured, expected |

**The rule for whoever designs a look: corners are cheap, light and shadow for each pixel are dear.** All of R1 to R8 together come to about 3 ms, so they fit once IM3 is there. What asks for more than 1 ms on the page: a lighter form for old devices.

**What was wrong here before the second measurement.** It said that nothing over the whole screen fits (a simple layer does), that 22 ms was an upper limit (a game takes 27), that 60 was just possible with EN4 and ×0.79 (it is not), and that mist and rich scenery had to wait for EN4 (they do not).
And the first measurement was not slowed down by the 30 Hz: the same picture took 22 ms both times. So its lines count in full.

**A steady 30, then.** The games already draw 30 at rest. 30 even pictures look calmer than 37 uneven ones. What a finger that drags something feels of it (Penguins, Fireflies) has to be tried on the iPad, by the owner, before it goes live. The rules are in IM4 of [`../improvements.md`](../improvements.md).

## 2. Pace and automatic quality: a hole

`createFrameWatch` steps down under 26 pictures a second and up above 57. **Between those it does nothing.** The iPad draws about 37 (second measurement), swinging between 30 and 60 for a whole game, and "automatic" finds that good.
- Judge against the pace of the screen (30, 50, 60, 120), by the slowest 5%. The loop measures that on every device itself. The numbers are in IM4.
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

`board.update` takes 0.3 to 1.1 ms and `render` 0.4 to 0.8 (software, level 60). On the iPad the two are up to 5 ms for the test scene, so there this work does count. But every picture leaves **132 to 385 KB** of litter: Burrow 385, Penguins 178, Starfish 169, Fireflies 162, Wind-Ups 132. That is 8 to 23 MB a second at 60, and clearing it can cost a picture on an old device. Two sources:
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
| 2 | **IM3, then IM4** | Cheaper shadow, then the pace of the screen or a steady 30, and steps in sharpness | right after L1, **before** IM7, IM8 and any new look reaches a game | middle. The largest gain for the old iPad |
| 3 | **EN2** | A light that does not hang on Three.js' arguments; one material for each kind of mesh | in L1 | small |
| 4 | **EN3** | The start screen gives its memory back | in L1 | small |
| – | **EN4** | Scenery that stands still is drawn once | **not now**: first a trial of Burrow on the iPad | middle to large, for a gain that the iPad did not show |
| 5 | **EN5** | No litter in a picture | with A1 and A3, measured by EN1 | small |
| 6 | IM9 | Three.js 0.188 | last, as planned | small after EN2 |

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
- **Done 2026-12-26** in 0.4.0, another way: a twin of the material for each kind, only for the draw, so no game changes a call ([`../progress/L1.md`](../progress/L1.md)).

### EN3 Give the memory back (part of L1)
- Leaving the start screen, the shelf, the pool or the hill: `renderer.setSize(1, 1, false)`. Coming back asks for the size again. `close()` of L1 is for good; this is for a while.
- The shadow map without its colour part (4 MB) only if Three.js allows it without tricks.
- 0.4.0 has `rest(renderer)`; a game calls it when it takes L1. The colour part of the shadow map was not looked at.
- Done when: during a level there is one large canvas, counted in all five games, and the start screen is the same after coming back, also after turning the tablet meanwhile.

### EN4 Kept scenery
**Put aside after the second measurement.** On the iPad the kept ground saved 16% (3.5 ms), with IM3 in it. IM3 alone, on everything, saved 19% there. So the keeping itself gave nothing that shows, where software had promised a third.
Reading two pictures as large as the screen seems to cost that chip about what the light does. Rich scenery does not need it either: triangles are cheap. One thing could still save it: Burrow paints its pixels 1.9 times, the test ground only once.
So build it only if a trial of Burrow on the iPad gives **3 ms or more on top of IM3**. The page now has IM3 on the ground alone beside it. What follows is what was found in software.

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
- Costs about two pictures of time when a level opens or the size changes, and 10 MB.
- While the camera moves, the ordinary materials draw. They change back when it rests, so the two must not be told apart.
- Not for what sways, flows, or sets numbers of its own in `onBeforeRender`: a place would have to say what stands still.
- The gain would not only be speed. What is drawn once may have sixteen looks at the shadow, soft shade in corners and patterns, on the oldest iPad. That is a change of look: pictures to the owner first.
- Done when: the three games have it, less than 1% of the pixels differ by more than 2 of 255 and nobody finds them side by side, turning the tablet and a lost chip are tested, and the device page or a game shows the gain on a real iPad.

### EN5 No litter
- `board.update` and what it calls make no new lists, objects or iterators at rest, and few while moving. Count, do not guess: under 40 KB a picture in each game.
- Start with Burrow's animals (A3) and Penguins (A1).

## 9. What to change in what was planned
- **IM4** no longer waits for a result at 60 Hz, and comes before IM7 and IM8.
- **IM9**: the reason was wrong, the risk was larger than written, and most of it goes away with EN2.
- **IM2** stands. Safari can build shaders beside the page; one took 73 ms on the iPad.
- **CL3** (mist) and the quiet picture touch every pixel of the scenery, 0 to 9% in software. On the iPad one such layer could not be measured, so they need not wait for anything but IM3.

## 10. Not checked
- One iPad, two measurements, of a test scene and not of a game. No Android, no iPhone, no device with 120 Hz. Whether "saver" holds 60 there is not known.
- EN4 in a real game was only drawn in software. Not with a moving camera for long, nor on all places.
- WebKit was not run for this report. Memory of the canvases is worked out from their size, not read from a device.
- Turning the tablet was read in the code, where size and layout follow; not tried on a device. Low memory was not provoked.
- Forts and Sunfair were not measured.
