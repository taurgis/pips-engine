/** The fake browser for a game's start screen: it gives the screen what it asks for, and notes what it did. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { homeHarness } from '../../testing/home.js';

/** The least of a start screen: a button that plays, and a stage that shows Pip. */
function createHome(root, callbacks, screens) {
  const button = document.createElement('button');
  button.setAttribute('data-key', 'play');
  button.addEventListener('click', () => callbacks.onPlay(callbacks.getState().levels.length));
  root.append(button);
  callbacks.createStage().showPip('place', screens?.extra ?? null);
}

const { levels, upTo, open } = homeHarness({
  createHome, placeOf: (level) => `part ${level}`, count: 3,
  stage: (log) => ({ act: (key) => log.push(['act', key]) }),
});

test('the start screen runs on the fake browser, and what it asks is written down', () => {
  const screen = open({ solved: upTo(2) }, { extra: 'guest' });
  screen.tap('play');
  assert.deepEqual(screen.called('play'), [['play', 3]]);
  assert.deepEqual(screen.drawn, [['showPip', 'place', 'guest']]);
  assert.deepEqual(screen.keys(), ['play']);
  assert.equal(levels(2)[1].place, 'part 2');
  assert.equal(typeof screen.view.act, 'function');
});

test('without a second canvas there is no stage', () => {
  assert.throws(() => open({}, { noStage: true }), /no second canvas/);
});
