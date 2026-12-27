# IM6: the same movement on every device

Status: done in the engine as 0.12.0, off unless a game gives `steady: true` to `createPip`. **No game asks for it yet.**

## What was found
The springs were already worked out in steps of at most 1/120 s. What differed between devices ran once a picture: what a pose asks of the springs, the moment he pushes off, his waiting and blinking, the change from one pose to the next and the steps of his paws. So a `steady` Pip takes all of that in steps of 1/120 s, and draws once a picture (`fox/Pip.js`).

The closed formula for a spring ([`../animals.md`](../animals.md), AN3) was not used for him: it makes a spring right at any length of step, and leaves the rest as it is. At 1/120 s the springs he has are kept, so he moves as he does today on a fast screen.

The one set of easing sums came with A1 (`creatures/motion.js`). Pip's own two short ones stay where they are.

## How it was checked
| The plan asks | What was done |
| --- | --- |
| A leap differs less than 0.02 between 30 and 240 pictures a second | `tests/fox/steady.test.js`, every bone, also under water, a hop and a wave. Where the rate divides into the step (30, 45, 60, 90, 120, 240) nothing differs at all |
| No pixel changes without it | a Pip without `steady` is where `main` had him, bone for bone, in a run of moods, on a way and at 30, 60 and 120; `npm run draw` |

Measured on a leap against 960 pictures a second, the largest distance of any bone, in model units:

| Pictures a second | 30 | 37 | 45 | 59 | 90 |
| --- | --- | --- | --- | --- | --- |
| Today | 0.61 | 0.48 | 0.47 | 0.51 | 0.23 |
| `steady` | 0.00 | 0.17 | 0.00 | 0.13 | 0.00 |

At 37 and 59 the largest distance is one step of a fast part (an ear at the push moves 0.17 in one step); on average it is under 0.006.

## Cost
On the machine that built it, a picture of Pip at "balanced" takes 0.24 ms at 30 instead of 0.10, and 0.13 at 60 instead of 0.08.

Seen in the games since: `steady` also makes more memory to clear. The litter `compare` counts rises by 55 to 70 kB a picture (at 60 a second), about double for Pip at 30, because his whole body is worked out at every step of 1/120 s. Reusing the objects of `fox/sheet.js` and `fox/mood.js` would mend it, should an old iPad stutter.

## Not checked
- No real iPad or phone, and not in a game.
- On a way (`travel`, Burrow) the game places him once a picture, so rates still differ a little there. Tried only with a made-up way, not with Burrow's.
- No child.

## What would also suit the games
Every game with Pip can ask for it. It matters most on a device at 30 pictures a second, which IM4 makes of an old iPad.
