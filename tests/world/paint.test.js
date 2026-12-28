/** Far land and its things: every one paints whole triangles, the same every time. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rise, soup } from 'pips-engine/world/paint.js';
import * as things from 'pips-engine/world/things.js';

const green = '#5cb04a';
const colourOf = (name) => (name === 'sunTree' ? [green, '#479a48', '#74c152'] : green);

test('every thing paints triangles with a colour and a haze at each corner', () => {
  for (const [name, thing] of Object.entries(things)) {
    const made = soup();
    if (name === 'leaves') thing(made, [1, 2, -3], [0.5, 0.6], green, 0.25);
    else thing(made, [1, 2, -3], 0.8, colourOf(name), 0.25);
    assert.ok(made.count > 0, name);
    const { position, color, haze } = made.build().attributes;
    assert.equal(position.count, made.count * 3, name);
    assert.equal(color.count, position.count, name);
    assert.equal(haze.count, position.count, name);
    for (const value of position.array) assert.ok(Number.isFinite(value), name);
    for (const value of haze.array) assert.ok(value >= 0 && value <= 1, name);
  }
});

test('a pole takes its width, lean and light', () => {
  const plain = soup();
  things.pole(plain, [0, 0, 0], 2, green, 0);
  const lit = soup();
  things.pole(lit, [0, 0, 0], 2, green, 0, { wide: 0.3, lean: 0.5, glow: '#ffffff' });
  assert.ok(lit.count > plain.count);
  const top = lit.build().attributes.position;
  assert.ok(Math.max(...Array.from({ length: top.count }, (_, i) => top.getX(i))) > 0.6);
});

test('a rise is thicker with haze at its foot, and where its veil is', () => {
  const hazeOf = (more) => {
    const made = soup();
    rise(made, { z: 0, deep: 1, crest: () => 1, colours: [green], haze: 0.1, wide: 1, ...more }, 0, 0);
    return [...made.build().attributes.haze.array];
  };
  const [plain, deeper, veiled] = [hazeOf({}), hazeOf({ foot: 0.8 }), hazeOf({ veil: () => 0.3 })];
  assert.ok(Math.abs(Math.max(...plain) - 0.5) < 1e-6);
  assert.ok(Math.abs(Math.max(...deeper) - 0.9) < 1e-6);
  assert.ok(Math.abs(Math.min(...veiled) - 0.4) < 1e-6);
});
