# Trial: faces, one skin and loose parts

What came out is in [docs/animals.md](../../animals.md). This is a trial, made to look at, not finished code. Nothing imports it.

- `face-paint.js`: Pip's face drawn per pixel by his own material. Shut and glad eyes, brows, blush and mouth are numbers. His open eyes are shapes, in `pip.patch`.
- `pip.patch`: the rest of the trial Pip, on `src/fox/`, `src/look/` and `tools/pip-fox/` of the newest `main` on 2026-12-26. Not in it: the new `data.js`; `npm run pip` makes that again.
- `one-skin.js`: one soft skin with weights from the balls an animal is stacked from. It uses the tool that makes Pip's skin.
- `animal-face.js`: the eyes of all animals in one material, four numbers for each animal. In the style of the first trial: the look has to follow Pip's own eyes.
- `loose.js`: ears, tail, head and belly follow on springs that are worked out exactly, over the numbers of a pose.
- `burrow.patch`: how Burrow's figures use the three above, on `src/render/figures/` of `7578805`. It reads the ready-made skins from a `skins.json` that is not here.
