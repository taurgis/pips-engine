/** The style sheet that goes with the pictures of a map (tools/map/). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sheetOf } from '../../tools/map/css.mjs';
import { root } from '../helpers/files.mjs';

const PLACE = { name: 'meadow', width: 1152, height: 767, ground: '#6ec20f', sky: '#74c2f3', behind: '#e2f5fd' };

test('each place gets its picture and its colours, and Pip his', () => {
  const sheet = sheetOf([PLACE, { ...PLACE, name: 'stream' }]);
  assert.match(sheet, /\.walk-at--meadow \{ --walk-shape: 1152 \/ 767; --walk-ground: #6ec20f; --walk-sky: #74c2f3; --walk-behind: #e2f5fd; \}/);
  assert.match(sheet, /\.walk-at--stream::before \{ background-image: url\('\.\/stream\.webp'\); \}/);
  assert.match(sheet, /\.walk-pip \{ background-image: url\('\.\/pip\.webp'\); \}/);
});

test('every name the walk asks a picture for is one the sheet or the walk itself sets', () => {
  const walk = readFileSync(join(root, 'src/ui/walk/walk.css'), 'utf8');
  const set = sheetOf([PLACE]) + walk;
  const asked = [...walk.matchAll(/var\((--walk-[a-z]+)/g)].map((match) => match[1]);
  // How far a hill stands aside has a fallback where it is used.
  for (const name of new Set(asked)) assert.ok(set.includes(`${name}:`), `${name} is set nowhere`);
});
