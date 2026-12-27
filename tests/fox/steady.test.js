import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createPipAhead } from '../../src/fox/ahead.js';
import { createPip } from '../../src/fox/Pip.js';

const spot = new Vector3();

/** Where every bone of a Pip is, each 1/30 s, at so many pictures a second.
 *  @param {number} rate @param {boolean} steady @param {(pip: ReturnType<typeof createPip>) => void} ask */
function film(rate, steady, ask, seconds = 6, make = createPip) {
  const pip = make({ preset: 'saver', steady });
  ask(pip);
  const frames = [];
  for (let i = 1; i <= seconds * rate; i++) {
    pip.update(1 / rate);
    if (i % (rate / 30)) continue;
    pip.group.updateMatrixWorld(true);
    frames.push(Object.values(pip.bones).flatMap((bone) => bone.getWorldPosition(spot).toArray()));
  }
  pip.dispose();
  return frames;
}

/** The most that two films differ, in model units. */
const apart = (a, b) => Math.max(...a.map((frame, i) => Math.max(...frame.map((x, k) => Math.abs(x - b[i][k])))));

const asks = {
  cheer: (pip) => pip.setPose('cheer'),
  'cheer under water': (pip) => { pip.setWet(1); pip.setPose('cheer'); },
  'a hop': (pip) => pip.hop(),
  'a wave': (pip) => pip.setPose('wave'),
};

for (const [name, ask] of Object.entries(asks)) {
  test(`a steady Pip: ${name} is the same at 30, 60 and 240 pictures a second`, () => {
    const fast = film(240, true, ask);
    for (const rate of [30, 60]) assert.ok(apart(film(rate, true, ask), fast) < 0.02, `${rate} pictures`);
  });
}

test('a steady Pip moves as Pip does today at 120 pictures a second', () => {
  assert.ok(apart(film(120, true, asks.cheer), film(120, false, asks.cheer)) < 1e-9);
});

test('a Pip who was not asked to be steady still takes one step a picture', () => {
  assert.ok(apart(film(30, false, asks.cheer), film(240, false, asks.cheer)) > 0.2);
});

test('a Pip made ahead in steps is as steady as one made at once', () => {
  const ahead = (options) => createPipAhead(options).make();
  assert.ok(apart(film(30, true, asks.cheer, 6, ahead), film(30, true, asks.cheer)) < 1e-9);
});
