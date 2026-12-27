/** The next screen is made behind the wave, once, and not at all when the child went elsewhere. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPassage, FADE, WAVE } from 'pips-engine/feel/passage.js';
import { fakeDom } from '../helpers/fake-dom.js';

function passage({ calm = false } = {}) {
  const { doc } = fakeDom();
  const parent = doc.createElement('body');
  /** @type {{ run: () => void, ms: number }[]} */
  const timers = [];
  const made = createPassage({
    parent: /** @type {any} */ (parent), colours: ['#111111', '#eeeeee'], calm: () => calm,
    later: (run, ms) => timers.push({ run, ms }), frame: (run) => run(),
  });
  const node = parent.children[0];
  const tick = () => { const { run, ms } = timers.shift(); run(); return ms; };
  return { made, node, tick, timers };
}

test('it covers, swaps behind the cover and leaves', () => {
  const { made, node, tick } = passage();
  let swapped = 0;
  assert.equal(made.go(() => { swapped += 1; }), true);
  assert.equal(node.className, 'pip-wave is-in');
  assert.equal(made.busy, true);
  assert.equal(swapped, 0);
  assert.equal(tick(), WAVE.cover * 1000);
  assert.equal(swapped, 1);
  assert.equal(node.className, 'pip-wave is-out');
  tick();
  assert.equal(node.className, 'pip-wave');
  assert.equal(made.busy, false);
});

test('a second tap while it covers starts nothing', () => {
  const { made, tick } = passage();
  let swapped = 0;
  made.go(() => { swapped += 1; });
  assert.equal(made.go(() => { swapped += 100; }), false);
  tick();
  tick();
  assert.equal(swapped, 1);
});

test('dropped, it swaps nothing and frees the screen', () => {
  const { made, node, tick } = passage();
  let swapped = 0;
  made.go(() => { swapped += 1; });
  made.drop();
  tick();
  assert.equal(swapped, 0);
  assert.equal(node.className, 'pip-wave');
  assert.equal(made.busy, false);
});

test('a screen that fails to be made does not stay covered', () => {
  const { made, node, tick } = passage();
  made.go(() => { throw new Error('no level'); });
  assert.throws(tick, /no level/);
  tick();
  assert.equal(node.className, 'pip-wave');
});

test('calm motion is a short fade', () => {
  const { made, node, tick } = passage({ calm: true });
  made.go(() => {});
  assert.equal(node.className, 'pip-wave is-calm is-in');
  assert.equal(tick(), FADE.cover * 1000);
  made.dispose();
});
