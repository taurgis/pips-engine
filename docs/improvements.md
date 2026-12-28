# Improving the engine: what was found

Researched 2026-12-26 on copies of Wind-Ups, Fireflies, Starfish, Penguins and Burrow (`main` of that day), with public Three.js projects beside them.
The order in [`plan.md`](plan.md) leads: a part first moves in without a changed pixel, then it is improved here, once for all games. The Android and iPhone app, accessibility and Sunfair are not in here.

**How the numbers were made.** The real games, level 60, 1024x768, quality "balanced", drawn by the processor (SwiftShader) on a cloud machine. They say which part of a frame weighs most
and which of two shaders is cheaper. **They are not frames per second on an iPad**: a graphics chip divides its time differently. IM1 is there to mend that; its first result is under "On a real device".

## In short

| Id | What | After | Look changes | Gain | Cost and risk |
| --- | --- | --- | --- | --- | --- |
| **IM1** | A test page that measures on a real tablet or phone | E0 | no | real numbers for all that follows | small, no game touched |
| **IM2** | Compile what the board needs first, never while playing | L1 | no | first seconds after Play: longest wait 434–672 ms, about 60 ms when all was ready | small |
| **IM3** | Shadow with four fixed samples instead of five that jump about | L1 | hardly: 0.05–0.54% of the pixels, along the edge of a shadow | 7–15% of a frame | small |
| **IM4** | A steady 30 for who cannot hold 60, and a little less sharp before shadow and ink line go | IM3 | only on a device that is too slow: even instead of jumpy. The owner feels it first | 17–30% of a frame per step | middle |
| **IM5** | Shader check that tries again, in Burrow too | L1 | no | a rare black or missing figure mends itself | small |
| **IM6** | Pip's springs in fixed steps, one set of easing sums | A1 | hardly | the same leap on every device | small |
| **IM7** | Finishes: tin, brass, glass; tone curve per game | L1 | **yes, chosen by the owner** | glass in Fireflies, clear colours in Starfish | small |
| **IM8** | Reflections in still water | L1, B2 | **yes, chosen by the owner** | water looks like water, in Penguins first | middle: 8–13% of a frame there in software; a heavier trial cost an old iPad 41% |
| **IM9** | Three.js 0.188 | IM2, IM3, EN2 | must not | stay up to date | without EN2 no figure is drawn at all; with it small |

The owner saw pictures of IM7 (glass in Fireflies, clear colours in Starfish) and IM8 (Penguins) on 2026-12-26 and wants all three. Anything beyond those is shown first.

Order: IM1 is done. After L1: IM2, IM3, IM5, then **IM4**, IM7, IM8. IM9 last. One at a time, each a version of its own.
IM4 moved forward on 2026-12-26: why, and how much room the old iPad has, is in [`research/technique.md`](research/technique.md).

## On a real device

First result of the IM1 page, 2026-12-26: an iPad on Safari 15.6.8, landscape. The model was not given; its screen (768x1024 @2) fits an iPad Air 2 or mini 4.

```
PIPTEST 1 · 0.1.0 · 2026-12-26
iPad · Safari 15.6.8
Apple GPU
scherm 768x1024 @2
tekent 1326x904 · 30 Hz
schaduwfilter ja · parallel ja
eerste beeld 514 ms · shader 73 ms
in het echt, ms (midden/traagste 5%)
 gewoon 33/34
 zuinig 33/34
per beeld, ms (midden/traagste 5%)
 leeg 10/11
 grond 15/16
 met Pip 19/21
 druk (basis) 22/24
 schaduw 4 vast 18/20 -19%
 schaduw 1 16/19 -26%
 geen schaduw 12/15 -46%
 scherpte 89% 15/21 -29%
 scherpte 79% 16/19 -26%
 scherpte 63% 12/15 -45%
 mooi 31/42 +44%
 zuinig 8.6/12 -60%
 mediump 19/22 -12%
 water 22/25
 water met spiegel 31/37 +41%
verschil ronde 2 tegen ronde 1: -1%
```

**How far to trust it.** The screen ran at 30 pictures a second, also in "saver", which needs far less than 33 ms. So something held it there, probably Low Power Mode, and that can also slow the chip. It did not: the second measurement below gives the same 22 ms at 60.
89% sharpness came out cheaper than 79%, so take 2 ms either way. An empty picture already costs 10 ms (clearing, smoothing edges, reading back), so a percentage of a whole line is smaller than the share of the drawing itself.

| For | What it says |
| --- | --- |
| IM2 | Worth doing first. The browser can build shaders beside the page (`parallel ja`), one took about 70 ms, the first picture half a second |
| IM3 | Worth more than in software: four fixed samples save 4 of 22 ms. The shadow is smoothed on 15.6 |
| IM4 | 63% sharpness saves as much as dropping the shadow. Judged against the pace of the screen it need not wait for a result at 60 Hz |
| IM6 | A device at 30 pictures a second is real, and there the leap differs most |
| IM8 | **9 ms a picture, 41%.** Twelve mirrored toys under full toon light, more than the icebergs of the trial, which was not measured here. Until it is: off on iPadOS 15 and older |
| IM7, IM5, IM9 | Nothing measured |

Not a package: `mediump` was 12% cheaper here (2 to 4% dearer in software). Look again with the next result. High quality cost 44% more, so old devices keep stopping at balanced. Whether "saver" can have a shadow again is not decided.

The order after this result stayed the same; later that day IM4 went before IM7 (see "In short").

### The second measurement

The same iPad, later that day, with the second button of the page. Now the screen ran at 60, so the 30 of the first time was probably Low Power Mode.

```
PIPTEST 2 · 0.2.1 · 2026-12-26
iPad · Safari 15.6.8
Apple GPU
scherm 768x1024 @2
tekent 1326x904 · 59 Hz
rekenwerk 5.0/7.0 ms · scherpte wisselen 1.5 ms
beelden na elkaar, zonder wachten: ms samen
 1x 27 · 2x 41 · 3x 52 · 4x 59 · 6x 60
per beeld, ms (midden/traagste 5%)
 leeg, geen schaduw 9.5/11
 druk (basis) 22/23
 schaduw bewaard 19/21 -12%
 4x driehoeken 24/26 +9%
 10x losse stukken 25/28 +14%
 8x Pip 25/30 +17%
 grond met papier 21/25 -5%
 waas over alles 21/24 -2%
 grond bewaard 18/21 -16%
verschil ronde 2 tegen ronde 1: +4%
```

The busy picture took 22 ms both times, so the first result was not slowed down after all: its lines count. What this one says, with the sums and why one picture takes 27 and six take 60, is in [`research/technique.md`](research/technique.md), section 1. In short:

| For | What it says |
| --- | --- |
| IM3 | Stays first. Its 4 ms are a third of what the drawing itself takes (12.5) |
| IM4 | 27 ms for a picture as a game draws it: about 37 a second. 60 is out of reach, also when softer. **A steady 30 at full sharpness** |
| EN4, kept scenery | −16%, no more than IM3 alone. Put aside |
| AN1, AN2, LK5: more triangles | Cheap: 0.02 ms for a thousand. A whole Pip more costs 0.5 ms |
| CL3, LK4: mist, a pool of light | One see-through layer over everything could not be measured. Need not wait for EN4 |
| IM8 | Not in this one. At a steady 30 a light one of 3 ms at most would fit; the trial took 9. Off until then |

## Where a frame goes

One big mesh takes about half of a frame: the ground in Wind-Ups (59 of 100 ms) and Fireflies (53 of 88), the wall in Starfish (40 of 125), hill, lawn and far land in Burrow (67 of 116).
Penguins is the cheapest (58 ms), because its sea has a small shader of its own without a shadow. So the price is per pixel. The number of draw calls (19–29) and triangles (44,000–65,000) is small.

| Taken away | Saves | |
| --- | --- | --- |
| Looking up the shadow | 32–33% | while a shadow changes only 0.5–2.5% of the pixels: IM3 |
| Tone curve | 8–14% | folding our colours into the curve's own matrix gave nothing (−2 to +2%) |
| All of `MeshStandardMaterial` that the toon light does not use | 2–3% | not worth a shader of our own |
| Light at the corners instead of per pixel | 2–5% | 7–19% of the pixels change. Only for a flat floor, as Wind-Ups has |

A pixel is painted 1.24–1.37 times, in Burrow 1.91. Drawing Burrow's big background last brings that to 1.54. That can help Android chips; Apple's sort it out themselves. A line or two of `renderOrder`: take it along in L1 or B2.

## The proposals

### IM1 A test page for real devices
The reports of the games say again and again that nothing was measured on a real device. So: one page beside the gallery, with one big button.
It draws a few scenes (Pip, a full-screen ground with shadow, a crowd) in the variants of IM3, IM4 and IM8, some five seconds each, and shows a short text to copy: median and slowest 5% of the frame times, the pace of the screen,
size in pixels, whether shadow filtering works, how long a shader takes to compile. Nothing is sent anywhere.
- Draw more than once per frame until the device drops below the pace of its screen; otherwise everything reads 60.
- Done when: it runs on Safari 15 without errors, its text fits a message, and `docs/how-to.md` says how to read it.

### IM2 Compile first, and never while playing
The warm-up runs in small steps behind the start screen, stops when the child taps Play and does not go on. The programs of the board come late in it.
- Penguins, level 12 and 60: **6 programs compile in the middle of play** when Play is tapped after 1.5 s. After 45 s of waiting still 2. Starfish 1, Burrow 0.
- Tried: one `renderer.compileAsync(scene, camera)` when the level is loaded. Penguins goes from 9 to 17 programs at once, blocks 8–21 ms, is ready in 124–209 ms, and after that **0 programs compile while playing**. Starfish the same.
- Longest waits after a quick Play: Penguins 434 and 206 ms, Starfish 672 and 467, Fireflies 562 and 313. After a full warm-up: 62, 58 and 80.

Do: compile the board's programs first, also the hidden ones (pieces of an idea, confetti, the card at the end); go on warming up while the child thinks; keep the number of lights the same, because another number builds every shader again.
_The engine's part is built: `engine.compile(part)`, and `npm run draw` sees that the first picture after it makes no program (shadow maps left out). The games still have to call it, keep warming up after Play, and have their own test._

A test in the browser counts programs: none may be linked between the first move and the end card. Safari has `KHR_parallel_shader_compile` nearly everywhere, Android nearly nowhere, so there it has to stay behind the start screen.
- Done when: that test is green in all five games at levels 1, 12, 60 and a late one, and the waits above are under 100 ms on the same machine.

### IM3 A cheaper shadow
_Built in the engine as 0.6.0 (`look/shadow.js`, `installSoftShadow`). With `npm run compare`'s board pictures of all five games, before and after: only the pictures with a shadow differ (6 a game, at Balanced), in 0.03 to 0.95% of the pixels by more than 2 of 255, at most by 31, all along edges of shadows. Burrow was compared with the engine's board wired in, which it does not use yet. A frame on a real device was not measured again._

Three.js looks at five places in the shadow map and turns them by a random angle per pixel. That costs sines and gives a fine grain. Four fixed places give the same soft edge without grain.

| | Wind-Ups | Fireflies | Starfish | Penguins | Burrow |
| --- | --- | --- | --- | --- | --- |
| Four fixed | −11% | −13% | −10% | −7% | −12 to −15% |
| Two fixed | not measured | −16% | −15% | not measured | −13% |
| One | −22% | −23% | −16% | −9% | −23% |

With four, 0.05–0.54% of the pixels differ by more than 2 of 255, at most by 34. In the chunk `shadowmap_pars_fragment`, from `float phi` up to and including `* 0.2;`:

```glsl
vec2 o = texelSize * shadowRadius * 0.75;
shadow = ( texture( shadowMap, vec3( shadowCoord.xy + vec2( -o.x, -o.y * 0.4 ), shadowCoord.z ) )
  + texture( shadowMap, vec3( shadowCoord.xy + vec2( o.x * 0.4, -o.y ), shadowCoord.z ) )
  + texture( shadowMap, vec3( shadowCoord.xy + vec2( o.x, o.y * 0.4 ), shadowCoord.z ) )
  + texture( shadowMap, vec3( shadowCoord.xy + vec2( -o.x * 0.4, o.y ), shadowCoord.z ) ) ) * 0.25;
```

- Search for that code, not for a comment: comments are gone in the built Three.js. When it is not found: warn and keep Three's own, as `installToonShading` does.
- Safari 15.0–15.3 does not smooth a shadow map ([WebKit 232071](https://bugs.webkit.org/show_bug.cgi?id=232071); one person still saw it on 16.1). There the edge shows small steps instead of grain. Look at it on such a device before all games get it.
- One place may give **Battery saver a shadow** again, where toys now float. Decide that with IM1.
- Done when: pictures of all games side by side at three times the size, and no other pixel than along shadows differs.

### IM4 A steady pace
Now a slow device drops from "balanced" to "saver" in one go: shadow and ink line vanish and the picture gets coarse. And between 26 and 57 pictures a second `createFrameWatch` does nothing, which is just where the old iPad is: about 37 (second measurement).

| Sharpness | Fireflies | Burrow | Starfish | iPad, test scene |
| --- | --- | --- | --- | --- |
| ×0.89 | −17% | −9% | −17% | not to be trusted |
| ×0.79 | −29% | −29% | −26% | −26% |
| ×0.79 with IM3 | −35% | −30% | −30% | |
| ×0.63 | −51% | −49% | −49% | −45% |

At ×0.79 the difference is hard to find; the icons on the lanterns stay readable. At ×0.63 edges turn soft, still with shadow and ink.

**The beat** is the pace of the screen, measured, and at most 60: a screen of 120 or 144 Hz draws every second picture. In Low Power Mode it is 30.
Judge two seconds of lively pictures, by their mean and by the slowest 5%. A picture *holds* when the mean is at most 1.1 beats.

| Found | Do |
| --- | --- |
| It holds | nothing |
| At 60, not holding | **a steady 30 at full sharpness**: every second beat (until 0.18.2: ×0.89 and ×0.79 first when the mean was up to 1.3 beats) |
| At a steady 30 (or a beat of 30), mean over 36 ms | ×0.89, ×0.79, ×0.63, and only then "saver" |

- So the old iPad goes straight to a steady 30 with everything on: 27 ms now, about 23 after IM3. It does not get softer, and has some 6 ms for R1 to R8 ([`research/technique.md`](research/technique.md), section 1).
- Even is the point: 33, 33, 33 and never 17, 50. The ticker of `shared/pace.js`, which the games use at rest, can do it; it comes along from the games (the same in four, look at Wind-Ups').
- Another sharpness took 1.5 ms once on the iPad. So make the canvas smaller; stretching it as `model-viewer` does is not needed. Do it at rest or when a level loads, where nobody sees it.
- Up again: one step at a level load, after good windows as today. A step up that failed stays closed until the game starts again. What was too slow for 60 is not tried at 60 again in the same visit.
- **The owner feels it first**, on the old iPad: the game as it is beside a steady 30, also while dragging in Penguins and Fireflies. It changes how the game moves there.
- Done when: the present tests of the watch still hold where the behaviour is the same, with new ones for a beat of 30, 50, 60 and 120, for the table above, and for no flipping to and fro.
- _Built in 0.7.0, asked for with `createEngine({ pace })`: `look/steady.js` judges, `look/pace.js` holds the beat ([`how-to.md`](how-to.md), "A game holds a steady pace"). The table needs only the mean, so the slowest 5% is not looked at. The ticker of the games was not used for the beat: its second picture after a pause comes early. No game has `'auto'` yet: the owner tries a steady 30 on the old iPad first._
- _Changed in 0.18.2: the owner saw a softer picture on the old iPad. A level lighter than the test scene takes 18 to 22 ms a picture there, so it got ×0.89 or ×0.79 of the pixels to stay at 60, taken on when the next level loads. Now nothing is made softer for the sake of 60, which is what the owner had tried and liked: a steady 30, as sharp as before. Also, the slowest 5% of the pictures (at least two) are left out of the mean, because one long hitch in two seconds cost a step too. This takes the place of "the slowest 5% is not looked at" above. Reproduced with a clock driven in the built Starfish; not measured on the iPad._

### IM5 Sturdier
- **The picture taken away and given back** (`webglcontextlost`): tried in all five games. All come back by themselves; if not, after 4 s there is a notice with a button. Nothing to do, keep the test.
- **Safari now and then refuses a sound shader** when linking ("MSL compilation error", seen by others on 26.6). The makers of null3d compile it once more with an extra comment and link again. `watch-shaders` now only tells; let it try that once first.
- **Burrow has no `watch-shaders`.** L1 has to bring it, otherwise a refused shader stays unseen there. _Since then Burrow has it; 0.4.0 has it in the engine._
- Done when: a test refuses the first link and sees the figure drawn after the second.
- _Built in `look/watch-shaders.js`: a refused program gets one more try with a comment added, and only a second refusal is told. `npm run draw` refuses the first link of every program and draws every cell as before. A refusal by Safari itself was not seen._

### IM6 The same movement everywhere
After the same time, Pip was compared at 30, 60 and 120 frames a second with 240. Talking, pointing and waving hardly differ (mean 0.002 or less, in his own measure). Leaping does: Penguins at most 0.53 at 30 frames, Burrow 0.25.
The springs are worked out per frame. Give them fixed small steps (1/120 s, at most a few per frame). It costs next to nothing: the whole of Pip takes 0.06 ms.
Better, found the same day: a damped spring has a closed formula, right at any length of step, so 1/60 s is enough. Tried on the animals ([`animals.md`](animals.md), AN3; done together with this if the owner chooses that).
And the sums `ease`, `hop`, `mix`, `clamp`, `smooth` are written again up to 14 times in one game. They belong in `creatures/` (A1), one version with tests. _Since A1 `creatures/motion.js` has `clamp`, `mix`, `ease` and the sums for poses; each game drops its copies as it takes it._
Keep the pace: slow enough for a child to follow.
- Done when: a leap differs less than 0.02 between 30 and 240 frames a second.

**Built as 0.12.0** ([`progress/IM6.md`](progress/IM6.md)), and only where a game gives `steady: true`. It takes the first of the two ways, fixed steps of 1/120 s, but for the whole of Pip and not only his springs: the springs were already worked out in small steps, and what differed was the rest, which ran once a picture (what a pose asks, when he pushes off, the steps of his paws, his waiting). The closed formula would not have mended that.

### IM7 Finishes and colours
Tried on the real scenes, looked at, and only what helps is proposed.
- **Glass on the lanterns of Fireflies: yes.** A light spot, a soft patch and a brighter rim. No measurable cost, 0.65% of the pixels. An unlit lantern reads as glass, and the halves stay as different as before.
- **Clear colours in Starfish: yes.** The tone curve that Wind-Ups has. Stars and planks get fresher, the wall behind them calmer, so the pieces stand out more. +2%, within the noise.
- Clear colours elsewhere: **no.** In Penguins the ice turns blue and **the pale spots of the free places vanish**, so a child no longer sees where they are. Fireflies and Burrow hardly change. So the curve is an argument per game, never one for all.
- A wet shine on the starfish: no, the streak runs through their faces. A polished porthole: too flat to show. A sheen on Penguins' ice and hats: not visible at playing size.
- Dancing light lines on the wreck: no. Soft enough to be calm they are invisible, and when visible they mix with the net on the wall.

In the engine: `finish: 'tin' | 'brass' | 'glass'` on a material, as `#ifdef`s in the one toon light (the first two exist in Wind-Ups), and `tone` as an argument.

### IM8 Reflections in still water
What stands at the water is drawn once more upside down, before the rest, only where the water lies in front (`depthFunc: GreaterDepth`, no depth written), half see-through, fading out with depth and with a slight wave. No second picture, no texture.
Tried in Penguins for the icebergs: 3.4% of the pixels, **+13%, with IM3 +8%**, and Penguins stays far cheaper than the other games. In the trial it uses the full toon light; a small shader without lamps should be cheaper (expected, not measured).
Off in "saver", on iPadOS 15 and older (see "On a real device") and in the calm picture for accessibility; the wave stands still in calm mode. It must never lie where a child looks for a piece. Also possible: the pond and beach of Fireflies.
- To mind: use blending with `transparent: false`, or Three.js draws it over everything else afterwards. Bright crystals need a ceiling on their brightness.
- `Reflector` and `MeshReflectorMaterial` draw the whole scene a second time: too dear for this.

### IM9 Three.js 0.188
Released 2026-12-21. Tried the same day as this was written: `RE_IndirectSpecular_Physical` lost an argument, so **our toon light no longer compiles and every figure disappears**, while all tests stay green.
Without our own `RE_IndirectSpecular` (EN2) 0 of 120 pictures of Pip differ between 0.187 and 0.188. Boards were not compared. The new `compileAsync`, first named here as good for IM2, is only in the WebGPU renderer, which we do not use.
Upgrade in one version of its own, with `npm run compare` for every game. Different pixels: find out why first. No hurry.

## Public projects

| Project | What it does that we can use | Licence | We take |
| --- | --- | --- | --- |
| [model-viewer](https://github.com/google/model-viewer) | steps in sharpness, stretches the canvas instead of making a new one | Apache-2.0 | idea (IM4) |
| [drei](https://github.com/pmndrs/drei) | judges against the pace of the screen, stops flipping | MIT | idea (IM4); it is for React |
| [folio-2025](https://github.com/brunosimon/folio-2025) | fixed order in the game loop, one palette texture | MIT | nothing now, we have vertex colours |
| [Edelweiss](https://github.com/felixmariotto/Edelweiss) | lowers quality while running | CC0 | idea (IM4) |
| [Stylized castle](https://dev.to/keaukraine/stylized-castle-webgl-demo-1k29) | few shadow samples, shadow at half the frame rate, small vertices | not stated | idea (IM3); we already refresh shadows less at rest |
| [Tailwind Voyage](https://discourse.threejs.org/t/97249) | fixed number of lights, draws everything once at the start | article | idea (IM2) |
| [Sixty frames](https://tympanus.net/codrops/2026/08/22/sixty-frames-for-the-record-a-three-js-game-seven-fly-throughs-and-a-wall-of-crts/) | no compiling during play as a rule, slowest 5% instead of the mean | article | idea (IM2, IM4) |
| [Slow Roads](https://web.dev/case-studies/slow-roads) | making land spread over frames, no new memory while playing | article | we do so already |
| [null3d](https://github.com/null3d-engine/null3d/pull/312) | links a refused shader once more | not looked up | idea (IM5) |

**No new dependency is needed.** Looked at and left:
- detect-gpu (MIT): 716 KB of tables, fetched from another server by default, and Apple hides the name of its chip. IM1 and IM4 measure instead.
- postprocessing (Zlib): bloom, outlines and ambient shade are passes over the whole screen, and the price of our games is per pixel.
- instanced-mesh and three-mesh-bvh (MIT): for thousands of things. Ours have at most a few dozen.
- three.quarks (MIT), camera-controls (MIT), troika (MIT), meshoptimizer (MIT): sound, but they solve nothing we lack.
- gsap (its own licence), lygia (Prosperity licence), enable3d (LGPL-3.0): the licence does not fit an MIT repository.
- Another engine (PlayCanvas, Babylon.js): everything would have to be made again.

Whoever does take code: check the licence that day, and name it in `THIRD_PARTY_NOTICES.txt` of every game.

## Also looked at
- `mediump` in shaders: faster on some chips of old iPads according to their maker, slower on some Android chips according to another project. Only with IM1 in hand.
- Backgrounds: B1 and B2 of the plan cover making them. For speed, one thing counts there: the big mesh of a place decides the frame, so give flat land without a shadow a shader of its own, as the sea of Penguins has.
- Uploads per frame are small (0–7 per frame, 1–17 KB). Nothing to gain.

## Not checked
- No real iPad, iPhone or Android device, and not Safari itself. Percentages may differ there, in either direction.
- One level per game for speed (60), three for compiling (1, 12, 60). Forts and Sunfair not at all.
- The pictures of IM7 and IM8 are trials: one level, one screen size, not in grey, not with a child.
- Stars, versions and licences are those of 2026-12-26. How often the public packages are downloaded was not visible.
