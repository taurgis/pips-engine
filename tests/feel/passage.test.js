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

/** A passage that a game draws, with the frames and the clock in hand. */
function drawn({ calm = false, scene } = {}) {
  const { doc } = fakeDom();
  const parent = doc.createElement('body');
  const create = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const node = create(tag);
    if (tag === 'canvas') node.getContext = () => ({ setTransform() {}, clearRect() {} });
    return node;
  };
  /** @type {(() => void)[]} */
  const timers = [];
  /** @type {(() => void)[]} */
  const frames = [];
  let time = 0;
  /** @type {[string, number][]} */
  const painted = [];
  const look = {
    cover: 0.4, leave: 0.5, colour: '#102030',
    scene: scene ?? (() => (phase, seconds) => painted.push([phase, seconds])),
  };
  const made = createPassage({
    parent: /** @type {any} */ (parent), look, calm: () => calm,
    later: (run) => timers.push(run), frame: (run) => frames.push(run), now: () => time,
  });
  const node = parent.children[0];
  const turn = (/** @type {number} */ ms = 0) => {
    time += ms;
    for (const run of frames.splice(0)) run();
  };
  return { made, node, painted, frames, timers, turn, tick: () => timers.shift()() };
}

test("a game's own passage is drawn frame by frame, and whole when the screen is made", () => {
  const { made, node, painted, frames, turn, tick } = drawn();
  assert.equal(node.className, 'pip-wave has-look');
  let before = null;
  made.go(() => { before = painted.at(-1); });
  assert.equal(node.className, 'pip-wave has-look is-in');
  turn(200);
  assert.deepEqual(painted.at(-1), ['in', 0.2]);
  tick();
  assert.deepEqual(before, ['in', 0.4], 'covered before the next screen is made');
  turn();
  turn();
  assert.equal(node.className, 'pip-wave has-look is-out');
  turn(250);
  assert.deepEqual(painted.at(-1), ['out', 0.25]);
  turn(900);
  assert.deepEqual(painted.at(-1), ['out', 0.5]);
  assert.equal(frames.length, 0, 'no frame is asked for when it is over');
  tick();
  assert.equal(node.className, 'pip-wave has-look');
  assert.equal(made.busy, false);
});

test("calm, a game's own passage is its colour alone", () => {
  const { made, node, painted, turn, tick } = drawn({ calm: true });
  made.go(() => {});
  assert.equal(node.style.background, '#102030');
  tick();
  turn();
  turn();
  tick();
  assert.deepEqual(painted, []);
  assert.equal(node.style.background, '');
});

test('a picture that cannot be drawn leaves the colour, and the level comes', () => {
  const error = console.error;
  console.error = () => {};
  try {
    const { made, node, tick } = drawn({ scene: () => { throw new Error('no canvas'); } });
    let swapped = 0;
    made.go(() => { swapped += 1; });
    assert.equal(node.style.background, '#102030');
    tick();
    assert.equal(swapped, 1);
  } finally {
    console.error = error;
  }
});
