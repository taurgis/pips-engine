# Pip's engine

The code that the Pip games share. The Pip games are small puzzle games for children of about seven, with no ads and no tracking. A fix made here reaches every game by taking a new version.

For now it holds Pip, the fox who is in the games, and the soft-toy look he is drawn in. What moves in next is in [`docs/plan.md`](docs/plan.md).

## Use
```json
"dependencies": { "pips-engine": "github:taurgis/pips-engine#v0.1.0" }
```
```js
import { createPip } from 'pips-engine/fox/Pip.js';
import { installToonShading } from 'pips-engine/look/materials.js';
```
`three` comes from the game. More in [`docs/how-to.md`](docs/how-to.md).

## Work on it
```bash
npm ci
npm run dev      # the gallery page
npm run verify   # all checks
```

MIT, see [`LICENSE`](LICENSE). Parts come from the Pip games, by the same author.
