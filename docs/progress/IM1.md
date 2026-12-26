# IM1: a test page for real devices

Status: done. The page is online, and the first result from a real device is in `docs/improvements.md`, "On a real device". It ran on Safari 15.6 without errors.

## What the plan asks, and how it was checked
- **One big button, a few scenes in the variants of IM3, IM4 and IM8, a short text to copy.** Run from start to end in headless Chromium (software renderer) at 375x667 and 1024x768: about a minute each, 27 lines of result, copying worked, no errors, no requests to other servers.
- **Draws more than once per picture.** Each measurement draws as often as fits in about 40 ms and reads a pixel back after every draw, so the pace of the screen does not hide the cost.
- **Runs on Safari 15 without errors.** The compatibility lint of the sources and the bundle (`npm run lint:compat`), then a whole run on an iPad with Safari 15.6.8.
- **The text fits a message.** A test keeps it at 30 lines of 48 signs or less, with made-up values.
- **`docs/how-to.md` says how to read it.** Section "Measuring on a real device".
- **Stops cleanly** when the page is left or the picture is taken away: both tried in Chromium.

On the software renderer the differences came out close to those in the research: four fixed shadow samples -11 and -12%, sharpness 79% -31 and -27%, the reflection +12 and +13%.

## The second measurement
Added after the first result, for what it left open: triangles, draw calls, figures, a texture, a see-through layer, a kept ground, and the pace when nobody waits for each picture. `docs/how-to.md` says how to read it.
Run from start to end in headless Chromium at 375x667 and 1024x768: under a minute, 20 lines, no errors, no requests to other servers. Four times as many triangles, loose pieces and the kept ground give the same picture as the basis (0.00 to 0.73% of the pixels differ, along edges).

## Not checked
- The second measurement on a real device.
- No iPhone or Android device, and no result yet at 60 pictures a second.
- Whether reading a pixel back after each draw costs the same share on an iPad's graphics chip as on others. `leeg` shows the bare cost of it.
- The pond with its reflection is a stand-in for the trial of IM8, not that trial.
- Chromium warns that reading pixels stalls the graphics chip. That stall is what is wanted here.

## For the games
Nothing changes in a game. The results decide the thresholds of IM4 and whether Battery saver can have a shadow again.
