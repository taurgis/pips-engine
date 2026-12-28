/** The map that the games share: how far the child is, the way, a part and back. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMap } from '../../../src/ui/walk/map.js';
import { progressOf, stretches } from '../../../src/ui/walk/progress.js';
import { MIDDLE, acrossRow, bend } from '../../../src/ui/walk/road.js';
import { installDom } from '../../../testing/fake-dom.js';

const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
const { partsOf, waitingLevel } = progressOf({
  size: 10,
  partOf: (id) => Math.ceil(id / 10),
  isOpen: (id, solved) => id <= Math.max(0, ...solved) + 1,
  nextLevel: (solved, live) => upTo(live).find((id) => !solved.includes(id)),
});
const PLACES = ['reef', 'reef', 'harbour'];
const levels = (n) => upTo(n).map((id) => ({ id, place: PLACES[Math.ceil(id / 10) - 1] }));

/** The map with `solved` levels, on a page. */
function open(solved, { live = 30, ...more } = {}) {
  const document = installDom();
  // Node's own page has no style and no scrolling: enough of both to look at.
  const seen = [];
  for (const make of ['createElement', 'createElementNS']) {
    const plain = document[make];
    document[make] = (...args) => Object.assign(plain(...args), { style: {}, scrollIntoView(how) { seen.push([this.getAttribute('data-key'), how.block]); } });
  }
  const calls = [];
  const layers = [];
  const back = document.createElement('button');
  const next = waitingLevel(levels(live), solved);
  const map = createMap({
    parts: partsOf(levels(live), solved), here: next === null ? null : Math.ceil(next / 10), back,
    words: { title: 'Map', place: (place) => `the ${place}`, levels: ({ from, to }) => `levels ${from} to ${to}`, level: (id) => `level ${id}`, done: (id) => `level ${id}, solved` },
    layers: ['edge', 'middle'],
    stop: () => document.createElement('i'),
    sign: () => Object.assign(document.createElement('i'), { className: 'sign' }),
    onPlay: (id) => calls.push(id),
    onLayer(kind, onBack) {
      const layer = { kind, onBack };
      layers.push(layer);
      return () => layers.splice(layers.indexOf(layer), 1);
    },
    ...more,
  });
  document.body.append(map.node);
  const all = (selector) => map.node.querySelectorAll(selector);
  return { document, map, back, calls, layers, seen, all, find: (key) => map.node.querySelector(`[data-key="${key}"]`), title: () => map.node.children[0].children[1].textContent };
}

test('the parts say what is reached and finished, and parts in one place make one stretch', () => {
  const parts = partsOf(levels(25), upTo(12));
  assert.deepEqual(parts.map((part) => [part.from, part.to, part.reached, part.finished]), [[1, 10, true, true], [11, 20, true, false], [21, 30, false, false]]);
  assert.deepEqual(stretches(parts).map((one) => [one.place, one.parts.length]), [['reef', 2], ['harbour', 1]]);
  // A part of which not every level is live is not finished.
  assert.equal(partsOf(levels(25), upTo(25))[2].finished, false);
  assert.equal(waitingLevel(levels(25), upTo(12)), 13);
  assert.equal(waitingLevel(levels(25), upTo(25)), null);
});

test('the rows of the way meet, and a stop stands on it', () => {
  for (const i of [-1, 0, 1, 7]) {
    // The last three points of a row are the first three of the one above it.
    acrossRow(i).slice(-3).forEach((x, k) => assert.ok(Math.abs(x - acrossRow(i + 1)[k]) < 1e-9));
    assert.ok(Math.abs(acrossRow(i)[MIDDLE] - bend(i)) < 1e-9);
  }
});

test('a stop for what can be played, Pip beside the one where the child is, and a way that is lit up to there', () => {
  const at = open(upTo(10));
  assert.deepEqual(at.all('.home-stop').map((stop) => stop.getAttribute('data-key')), ['part-1', 'part-2']);
  assert.equal(at.all('.home-stop')[0].getAttribute('aria-label'), '1–10, the reef, levels 1 to 10');
  assert.ok(at.all('.home-stop')[0].className.includes('is-done'));
  assert.ok(at.all('.home-stop')[1].className.includes('is-here'));
  assert.equal(at.all('.home-pip').length, 1);
  // From below, to the first stop, on to the second one: lit. Further: not.
  assert.deepEqual([...at.map.node.walk()].filter((one) => one.tagName === 'SVG').map((path) => path.getAttribute('class').includes('is-lit')), [true, true, true, true, false, false]);
  assert.equal(at.map.draw(), at.find('part-2'));
  assert.deepEqual(at.seen, [['part-2', 'center']]);
});

test('all solved: no Pip, and the last stop comes into view', () => {
  const at = open(upTo(30));
  assert.equal(at.all('.home-pip').length, 0);
  assert.equal(at.map.draw(), at.find('part-3'));
});

test('a part shows its levels as far as they can be played, and the way back goes along', () => {
  const at = open(upTo(13), { bringIn: 'nearest', rangeInHead: true });
  at.find('part-2').click();
  assert.deepEqual(at.all('.home-level').map((level) => level.getAttribute('aria-label')), ['level 11, solved', 'level 12, solved', 'level 13, solved', 'level 14']);
  assert.equal(at.all('.sign').length, 3);
  assert.equal(at.title(), 'the reef');
  assert.equal(at.all('.home-head-range').length, 1);
  assert.deepEqual(at.seen, [['level-14', 'nearest']]);
  assert.equal(at.document.activeElement, at.back);
  at.find('level-14').click();
  assert.deepEqual(at.calls, [14]);

  // The button of the screen.
  assert.equal(at.map.back(), true);
  assert.equal(at.layers.length, 0);
  assert.equal(at.title(), 'Map');
  assert.equal(at.document.activeElement, at.find('part-2'), 'the focus returns to the stop that was used');
  assert.equal(at.map.back(), false);

  // The device's own.
  at.find('part-1').click();
  assert.deepEqual(at.layers.map((layer) => layer.kind), ['part']);
  at.layers.pop().onBack();
  assert.equal(at.document.activeElement, at.find('part-1'));

  // Leaving for a level.
  at.find('part-1').click();
  at.map.close();
  assert.equal(at.layers.length, 0);
});
