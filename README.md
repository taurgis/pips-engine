# Pip's engine

The code that the Pip games share. The Pip games are small puzzle games for children of about seven, with no ads and no tracking. A fix made here reaches every game by taking a new version.

For now it holds Pip, the fox who is in the games, the soft-toy look he is drawn in, the renderer, light and picture quality of a board, buttons over a board so that switches and screen readers can play, the screens around a game (settings, the grown-ups corner, the cards, sixteen languages), and the sound: music, effects, Pip's voice and reading aloud, all made by code. What moves in next is in [`docs/plan.md`](docs/plan.md).

## Use
```json
"dependencies": { "pips-engine": "github:taurgis/pips-engine#17ad803aff5afbcbd3e15b42ddffcbca3337f37d" }
```
The commit of each version is in [`CHANGELOG.md`](CHANGELOG.md).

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
npm run draw     # draws the engine in a real browser
```

## For coding agents
[`AGENTS.md`](AGENTS.md) has the rules. The skills are written in [`skills/`](skills) and installed with [forward-nexus](https://www.npmjs.com/package/forward-nexus) for Claude Code, Antigravity and Mistral Vibe. A game installs the one about using the engine:
```bash
npx forward-nexus@3 add taurgis/pips-engine --skill using-pips-engine --agent claude-code,antigravity,mistral-vibe
```

MIT, see [`LICENSE`](LICENSE). Parts come from the Pip games, by the same author.
