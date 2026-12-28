/**
 * Makes the skins of the engine's own animals (`npm run skins`), from their
 * shapes. A game does the same for its own (docs/how-to.md, "An animal of one
 * piece").
 */
import { writeFileSync } from 'node:fs';
import { hedgehog } from '../src/creatures/animals/hedgehog.js';
import { makeSkin, skinText } from '../src/skin/make.js';

for (const kind of [hedgehog]) {
  writeFileSync(new URL(`../src/creatures/animals/${kind.name}-skin.js`, import.meta.url), skinText(makeSkin(kind)));
  console.log(`${kind.name}-skin.js`);
}
