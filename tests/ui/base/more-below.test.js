/** The sign that a card goes on below the screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { watchMore } from '../../../src/ui/base/more-below.js';
import { installDom } from 'pips-engine/testing/fake-dom.js';

/** A card of 300 px that holds `height` px, and a window that draws when told. */
function open(height) {
  const document = installDom();
  const card = document.createElement('div');
  const body = document.createElement('div');
  card.append(body);
  Object.assign(card, { scrollHeight: height, clientHeight: 300, scrollTop: 0 });
  const frames = [];
  const seen = { watched: [], stopped: false, changed: () => {} };
  const win = {
    requestAnimationFrame: (run) => frames.push(run),
    cancelAnimationFrame: () => { frames.length = 0; },
    ResizeObserver: class {
      constructor(run) { seen.changed = run; }
      observe(element) { seen.watched.push(element); }
      disconnect() { seen.stopped = true; }
    },
  };
  const stop = watchMore(card, body, win);
  const more = () => card.attributes.has('data-more');
  return { card, body, seen, stop, more, frame: () => frames.splice(0).forEach((run) => run()) };
}

test('a card that ends on the screen says nothing', () => {
  assert.equal(open(300).more(), false);
  // A border or a rounding is not worth a sign.
  assert.equal(open(306).more(), false);
});

test('a card that goes on says so, until it is scrolled to its end', () => {
  const { card, more } = open(600);
  assert.equal(more(), true);
  card.scrollTop = 300;
  card.dispatch('scroll');
  assert.equal(more(), false);
});

test('it looks again when a size changes, and after a tap that draws another page', () => {
  const { card, body, seen, more, frame } = open(300);
  assert.ok(seen.watched.includes(card) && seen.watched.includes(body));
  card.scrollHeight = 700;
  seen.changed();
  assert.equal(more(), true);
  card.scrollHeight = 300;
  card.dispatch('click');
  frame();
  assert.equal(more(), false);
});

test('once stopped it looks no more', () => {
  const { card, seen, stop, more } = open(300);
  stop();
  assert.ok(seen.stopped);
  card.scrollHeight = 700;
  card.dispatch('scroll');
  card.dispatch('click');
  assert.equal(more(), false);
});
