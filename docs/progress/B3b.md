# B3b: the chosen living things

Status: **the engine part is done.** Everything chosen that two games use is in `world/life/`; no game takes it yet. What was chosen: [`B3a.md`](B3a.md).

Snow, moving northern lights and drifting clouds were chosen for Fireflies only, so they are built there and not here: something moves in when two games use it.

## What is in
| File | What it draws | Ready made |
| --- | --- | --- |
| `butterfly.js`, `butterflies.js` | brimstone, peacock, white | go from spot to spot, sun themselves |
| `bird.js`, `birds.js` | robin, dunnock | bob, hop, flick, shuffle |
| `dragonfly.js`, `dragonflies.js` | blue, red | dart with a stop in the air, rest |
| `owl.js`, `owls.js` | tawny owl | blinks, tips its head, looks round |
| `snail.js`, `snails.js` | garden snail | creeps a short way and back |
| `leaf.js`, `leaves.js` | maple, oak, beech | fall, lie, are gone |
| `bud.js`, `buds.js` | a bud that opens | opens at `tap(i, t)` |
| `glints.js` | light on water | thin lines that drift, come and go |
| `reeds.js` | reeds with their heads | lean with the wind, a gust along the bank |
| `balloons.js` | bunches of three balloons | bob and lean on their strings |
| `fish.js` | a school of small fish, seen from above | passes now and then, a wave down each body |
| `sheet.js`, `flat.js`, `drawing.js` | the one drawing they are all made of | |

The large swimmers are three-dimensional, and come from a game as they are:

| File | From | Ready made |
| --- | --- | --- |
| `turtle.js`, `jellyfish.js`, with `swim-rig.js`, `swim-motion.js`, `swim-parts.js`, `swim-ribbon.js` | Starfish `render/animals/`, unchanged but for the imports | `swimmer.js`: goes by now and then, in the colour of the water, without an ink line |
| `whale-shape.js` | Penguins `render/places/bay-whale-shape.js`, unchanged but for the imports | `whale.js`: swims by far off under water |

Starfish and Penguins take these files first, with not one pixel changed. Penguins keeps the whale's dive (it is the whale bay's own); `whale.js` is a new, quiet way of swimming for a whale that does not come up, with the long flippers that in the bay show only through the water.

A ready-made thing is `{ object, update(t, calm), dispose() }`: flat, in its own x and y, facing +z. The game places the object and turns it to its camera. The picture follows from `t` and a seed, whatever was asked before; in calm motion it does not move. Burrow keeps its own behaviour (perches, fingers) and takes the drawings only, so that not a pixel changes there.

## Triangles
Two or three butterflies 200 to 300, two birds 190, two dragonflies 220, the owl 180, the snail 180, six leaves 190, two buds 150, sixteen glints 380, two clumps of reeds 80, a bunch of balloons 160, seven fish 80. One draw call each.

A turtle is about 7,400 triangles and a jellyfish 6,100 on Balanced, the whale about 2,000; each with its ink line where it keeps one.

The school of small fish on the chosen page was made of one of Starfish's animals, 12,700 triangles, which Wind-Ups cannot draw ([`B3a.md`](B3a.md)). `fish.js` is a flat one instead.

## How the animals move, and where that was looked up
- Butterflies bounce, the body dipping as the wings come up ([monarchs, measured](https://pmc.ncbi.nlm.nih.gov/articles/PMC7328400)); sitting, the wings are closed; the [peacock](https://www.butterfly-conservation.org/butterflies/peacock) opens them in the sun, the [brimstone](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/butterflies/brimstone/) does not. 4.5 beats a second, not the real ten, which thirty pictures a second cannot show.
- A robin bobs; a dunnock flicks its wings and shuffles low ([by behaviour](https://ociweb.bto.org/sites/default/files/identifying_birds_by_behaviour_by_dominic_couzens.pdf)).
- A dragonfly darts and stops in the air ([flight](https://physicstoday.aip.org/quick-study/dragonfly-flight)), rests with its wings flat ([rest](https://australian.museum/learn/species-identification/ask-an-expert/what-do-dragonflies-and-damselflies-look-like/)).
- An owl turns its whole head, as its eyes cannot move ([the neck](https://pmc.ncbi.nlm.nih.gov/articles/PMC8934767)), and bobs to judge how far a thing is ([bobbing](https://www.audubon.org/magazine/why-do-owls-bob-their-heads)).
- A snail only goes forward, on waves along its foot ([waves](https://pmc.ncbi.nlm.nih.gov/articles/PMC6514465)), and turns to go back.
- A leaf swings and hangs at the end of each swing, or tumbles ([a leaf falls](https://news.cornell.edu/node/319559)).
- The turtle and the jellyfish move as in Starfish (its sources are there). A humpback drives itself with slow up and down strokes of its flukes, a stroke in about five seconds ([baleen whales, measured](https://cob.silverchair.com/jeb/article/222/20/jeb204172/224449/Scaling-of-swimming-performance-in-baleen-whales)).
- A small fish swims with a wave down its body that is slight at the head and widest at the tail ([how fish swim](https://en.wikipedia.org/wiki/Fish_locomotion#Body/caudal_fin_propulsion)).

## How it was checked
- `tests/world/life.test.js`: the same picture at the same time whatever came before, nothing moves in calm motion, triangles, a bud closes again, no chance that is not repeated.
- Each thing drawn in Chromium at several moments and looked at.

## What was not checked
- In a game: none takes them yet. Placing, size against a board, and the games' budgets are still to be done.
- A real iPad, Safari.
