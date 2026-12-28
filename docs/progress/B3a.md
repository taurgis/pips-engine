# B3a: what lives in a background, and what was chosen

Status: done. The owner saw a page with a short film per line, of the game that has it and of rough sketches in other games, and chose on 2026-12-28. No game changed. B3b builds what was chosen.

## Chosen
Every sketch that was offered, on all sixteen lines.

| Kind | Comes from | Goes to | Sketch, triangles / draw calls |
| --- | --- | --- | --- |
| Butterflies | Burrow `render/places/butterfly.js` | Wind-Ups garden, Fireflies garden | 200 / 4, two of them |
| Birds (robin, dunnock) | Burrow `birds.js` | Wind-Ups garden, Fireflies garden | 190 / 4 for two |
| Falling leaves | Burrow `autumn-living.js`, `autumn-leaf.js` | Wind-Ups garden, Fireflies forest | 200 / 1 |
| Dragonflies | Burrow `stream-dragonfly.js` | Wind-Ups pond, Fireflies pond | 110 / 2 |
| Snail | Burrow `snail.js` | Wind-Ups garden, Fireflies garden | 180 / 2 |
| Owl | Burrow `owl.js` | Fireflies roofs and forest | 180 / 2 |
| Drifting clouds | Burrow meadow | Fireflies above the clouds | 800 / 1 |
| Small fish | Starfish start screen | Wind-Ups pond, Fireflies pond, Penguins under water | 12,700 / 1 for a school: needs a simpler fish |
| Turtle, jellyfish | Starfish `render/animals/` | Penguins | 7,400 and 6,100 / 1 |
| Whale | Penguins `render/places/bay-whale.js` | Starfish deep, far off | 2,400 / 6 |
| Driving snow | Penguins storm | Fireflies snow | 440 / 1 |
| Northern lights, moving | Penguins `render/places/aurora.js` | Fireflies snow, where they are painted still now | 720 / 3 |
| Light on water | Starfish reef | Wind-Ups pond, Fireflies pond | 380 to 430 / 1 |
| Swaying reeds | Starfish kelp (Burrow's grass in a gust does the same) | Wind-Ups pond, Fireflies pond | 70 / 1 |
| Balloons | Wind-Ups fairground (stand still during a level) | Burrow feast, Penguins feast | 120 / 1 |
| Buds that open at a tap | Burrow `living.js` | Wind-Ups garden, Fireflies garden | 150 / 2 |

The owner was told, and chose with it:
- calm motion rests everything (nothing falls, nothing swims past, an animal sits or lies still);
- "Extra clear" hides what is added;
- nothing comes over or behind a piece;
- at most two living things in a place; where more were chosen, B3b shares them out.

## What B3b has to watch
- **Wind-Ups** has about 550 triangles to spare in a room on Balanced, and **Fireflies'** garden stands at 29,937 of 30,000 ([`R9.md`](R9.md)). Several chosen kinds go to those two places.
- Wind-Ups' pond has a still dragonfly and a toy fish already.
- A part of the sketches was drawn over the scene (sizes in screen pixels). B3b places them in the world, so sizes and costs change.

## How it was checked
- Throwaway copies of the five games, built and filmed in Chromium at 1024x768 with a stepped clock; the sketches were added to the running scene. Every film was looked at as a row of frames.
- The page at 375x667 and 1024x768: no errors, no sideways scroll, choosing and copying work.
- Costs: counted from the sketches.

## What was not checked
- A real iPad or phone, Safari, the sketches on other screen shapes.
- The calm version and "Extra clear" of the sketches: the lines above say what B3b is to build.

## Against the list in the plan
- "Moths in the evening": Burrow has none; its evening has fireflies.
- "A penguin that leaps past": it passes on Penguins' start screen (`render/stage/traffic.js`). It was not on the page.
- "Small fish": on Starfish's start screen one fish passes at a time; the school is new.
- Fireflies' clouds, ripples, waves, snow and plants stand still.
- Woodlouse, windmill, icebergs, haze, the sliding penguins and the party guests stay where they are.
