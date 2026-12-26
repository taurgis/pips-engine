import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/files.mjs';
import { BLOCK_STEP, judge, TONE_STEP } from './judge.js';

/** A cell as sheet.js describes it, all one grey. `grid` is kept as numbers until it is judged. */
const cell = () => ({ cover: 0.3, ink: 500, shade: 900, tones: [0, 0, 0.5, 0.5, 0, 0, 0, 0], grid: new Array(16 * 16 * 3).fill(100) });
const packed = (made) => ({ ...made, grid: Buffer.from(made.grid).toString('base64') });
const said = (change) => {
  const is = cell();
  change(is);
  return judge({ a: packed(cell()) }, { a: packed(is) }).wrong.get('a') ?? '';
};

test('a picture that is the same, or nearly, passes', () => {
  assert.equal(said(() => {}), '');
  assert.equal(said((is) => { is.cover = 0.31; is.ink = 520; is.shade = 940; is.grid.fill(100 + BLOCK_STEP); }), '');
  assert.equal(said((is) => { is.tones = [0, 0, 0.5 + TONE_STEP / 2, 0.5 - TONE_STEP / 2, 0, 0, 0, 0]; }), '');
  assert.equal(said((is) => { is.grid[0] = 250; }), '');
});

test('empty, smaller, without ink, without shadow or another colour is named', () => {
  assert.match(said((is) => { is.cover = 0; }), /nothing is drawn/);
  assert.match(said((is) => { is.cover = 0.2; }), /covers/);
  assert.match(said((is) => { is.ink = 0; }), /ink/);
  assert.match(said((is) => { is.shade = 0; }), /shadow/);
  assert.match(said((is) => { is.tones = [0, 0, 0.4, 0.6, 0, 0, 0, 0]; }), /lit differently/);
  assert.match(said((is) => { is.grid[0] = 250; is.grid[3] = 250; }), /2 blocks/);
});

test('a cell that is gone or new is named', () => {
  assert.match(judge({ a: packed(cell()) }, {}).wrong.get('a'), /not drawn/);
  assert.match(judge({}, { a: packed(cell()) }).wrong.get('a'), /--update/);
});

test('expected.json holds no empty picture', () => {
  const expected = JSON.parse(readFileSync(join(root, 'tests/draw/expected.json'), 'utf8'));
  assert.ok(Object.keys(expected).length > 50);
  for (const [name, was] of Object.entries(expected)) {
    assert.ok(was.cover > 0.02, name);
    if (name.endsWith(' shadow')) assert.ok(was.shade > 100, `${name}: no shadow`);
  }
});
