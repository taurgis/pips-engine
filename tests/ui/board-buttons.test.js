/** The buttons over a board: what they are, where the focus goes, and that one tap is one move. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBoardButtons } from '../../src/ui/board-buttons/board-buttons.js';
import { fakeDom } from '../helpers/fake-dom.js';

const stop = (id, x = 100, y = 100, name = id) => ({ id, x, y, name });
const three = [stop('a', 100), stop('b', 200), stop('c', 300)];

function setup(more = {}) {
  const { doc, element, fire } = fakeDom();
  const root = element('div');
  const surface = element('canvas');
  const other = element('button');
  root.appendChild(other);
  const log = { pressed: [], rings: [], time: 0, busy: false };
  const board = createBoardButtons({
    root,
    surface,
    label: () => 'Board',
    press: (id) => log.pressed.push(id),
    ring: (at, fresh) => log.rings.push(at ? `${at.id}${fresh ? '!' : ''}` : null),
    busy: () => log.busy,
    say: (id) => `did ${id}`,
    now: () => log.time,
    ...more,
  });
  const [group, status] = root.children;
  const ids = () => group.children.map((node) => node.getAttribute('aria-label'));
  const button = (name) => group.children.find((node) => node.getAttribute('aria-label') === name);
  const click = (name) => fire(button(name), 'click');
  const touch = (type, x, y, pointerId = 1) => fire(surface, type, { clientX: x, clientY: y, pointerId });
  return { doc, root, other, board, group, status, log, ids, button, click, touch, fire };
}

test('a named region of real buttons comes before every other button', () => {
  const { root, other, board, group, ids, button } = setup();
  assert.equal(group.hidden, true);
  board.update(three);
  assert.equal(root.children[0], group);
  assert.equal(root.children.at(-1), other);
  assert.equal(group.hidden, false);
  assert.equal(group.getAttribute('role'), 'region');
  assert.equal(group.getAttribute('aria-label'), 'Board');
  assert.deepEqual(ids(), ['a', 'b', 'c']);
  assert.equal(button('a').type, 'button');
  board.update([]);
  assert.equal(group.hidden, true);
});

test('a button lies over the middle of its thing and is at least 48 px where there is room', () => {
  const { board, button } = setup();
  board.update([stop('a', 100, 60), { ...stop('b', 200, 60), size: 30 }, { ...stop('c', 300, 60), size: 80 }]);
  assert.deepEqual(button('a').style, { left: '76px', top: '36px', width: '48px', height: '48px' });
  assert.equal(button('b').style.width, '48px');
  assert.equal(button('c').style.left, '260px');
  board.update([stop('a', 120, 60, 'a again')]);
  assert.equal(button('a again').style.left, '96px');
});

test('a button does not lie over its neighbour or off the window, and stays big enough to aim at', () => {
  const { board, doc, button, click, log, touch } = setup();
  doc.defaultView = { innerWidth: 400, innerHeight: 232 };
  // Two places 36 px apart in height, one near the foot of the window, two on top of each other.
  board.update([stop('a', 100, 60), stop('b', 100, 96), stop('c', 200, 212), stop('d', 300, 100), stop('e', 310, 100)]);
  assert.equal(button('a').style.height, '36px');
  assert.equal(button('a').style.top, '42px');
  assert.equal(button('b').style.width, '36px');
  assert.equal(button('c').style.height, '40px');
  assert.equal(button('d').style.width, '24px');
  // A touch and a click are one press only when the touch is on the button as it is now.
  touch('pointerup', 100, 80);
  click('b');
  assert.deepEqual(log.pressed, []);
  touch('pointerup', 100, 76);
  click('b');
  assert.deepEqual(log.pressed, ['b']);
});

test('a button stays the same element while its id lives, also when the order changes', () => {
  const { doc, board, ids, button } = setup();
  board.update(three);
  const b = button('b');
  b.focus();
  board.update([three[2], three[1], three[0]]);
  assert.deepEqual(ids(), ['c', 'b', 'a']);
  assert.equal(button('b'), b);
  assert.equal(doc.activeElement, b);
  board.update([stop('d'), three[1], three[0]]);
  assert.deepEqual(ids(), ['d', 'b', 'a']);
  assert.equal(doc.activeElement, b);
});

test('when the focused place goes away, the next in reading order gets the focus', () => {
  const { doc, board, button } = setup();
  board.update(three);
  button('b').focus();
  board.update([three[0], three[2]]);
  assert.equal(doc.activeElement, button('c'));
  board.update([three[0]]);
  assert.equal(doc.activeElement, button('a'));
  board.update([]);
  assert.equal(doc.activeElement, null);
});

test('the ring follows the focus, and moves along without being new', () => {
  const { board, button, other, log } = setup();
  board.update(three);
  button('a').focus();
  board.update(three);
  assert.deepEqual(log.rings, ['a!']);
  board.update([stop('a', 140), ...three.slice(1)]);
  assert.deepEqual(log.rings, ['a!', 'a']);
  other.focus();
  assert.deepEqual(log.rings, ['a!', 'a', null]);
});

test('a press calls the game, and says what happened once the board rests', () => {
  const { board, click, log, status } = setup();
  board.update(three);
  click('b');
  assert.deepEqual(log.pressed, ['b']);
  log.busy = true;
  board.update(three);
  assert.equal(status.textContent, '');
  log.busy = false;
  board.update(three);
  assert.equal(status.textContent, 'did b');
  assert.equal(status.getAttribute('role'), 'status');
  click('b');
  assert.equal(status.textContent, '', 'emptied, so that it is read again');
});

test('a press while the board moves is kept, one at most, and done at rest', () => {
  const { board, click, log } = setup();
  board.update(three);
  log.busy = true;
  click('a');
  log.time = 1000;
  click('c');
  board.update(three);
  assert.deepEqual(log.pressed, []);
  log.busy = false;
  board.update(three);
  board.update(three);
  assert.deepEqual(log.pressed, ['c']);
});

test('a press that has to wait asks the game to hurry, and one that does not asks nothing', () => {
  let hurried = 0;
  const { board, click, log } = setup({ hurry: () => { hurried += 1; } });
  board.update(three);
  click('a');
  assert.equal(hurried, 0);
  log.busy = true;
  log.time = 1000;
  click('c');
  assert.equal(hurried, 1);
});

test('a kept press whose place is gone does nothing', () => {
  const { board, click, log } = setup();
  board.update(three);
  log.busy = true;
  click('a');
  log.busy = false;
  board.update(three.slice(1));
  assert.deepEqual(log.pressed, []);
});

test('the ring waits while the board moves, and comes back without being new after a press', () => {
  const { board, button, click, log } = setup();
  board.update(three);
  button('a').focus();
  click('a');
  log.busy = true;
  board.update(three);
  assert.deepEqual(log.rings, ['a!']);
  log.busy = false;
  board.update(three);
  assert.deepEqual(log.rings, ['a!', 'a']);
});

test('a touch and then a click at the same place is one move', () => {
  const { board, click, touch, log } = setup();
  board.update(three);
  assert.equal(touch('pointerdown', 104, 98).stopped, false);
  touch('pointerup', 104, 98);
  log.time = 300;
  click('a');
  assert.deepEqual(log.pressed, []);
  click('a');
  assert.deepEqual(log.pressed, ['a'], 'one touch stands against one click');
  touch('pointerup', 100, 100);
  log.time = 1000;
  click('a');
  assert.deepEqual(log.pressed, ['a', 'a'], 'later it is a press of its own');
});

test('a click and then a touch at the same place is one move', () => {
  const { board, click, touch, log } = setup();
  board.update(three);
  click('a');
  log.time = 300;
  assert.equal(touch('pointerdown', 100, 100, 7).stopped, true);
  assert.equal(touch('pointerup', 100, 100, 7).stopped, true);
  assert.equal(touch('pointerdown', 100, 100, 8).stopped, false, 'the next finger plays');
  assert.deepEqual(log.pressed, ['a']);
});

test('a finger elsewhere or later is not held back, and a click elsewhere counts', () => {
  const { board, click, touch, log } = setup();
  board.update(three);
  click('a');
  assert.equal(touch('pointerdown', 300, 100).stopped, false);
  log.time = 900;
  assert.equal(touch('pointerdown', 100, 100).stopped, false);
  touch('pointerup', 300, 100);
  click('b');
  assert.deepEqual(log.pressed, ['a', 'b']);
});

test('a key that is held down presses once', () => {
  const { board, button, fire } = setup();
  board.update(three);
  assert.equal(fire(button('a'), 'keydown', { key: 'Enter', repeat: true }).prevented, true);
  assert.equal(fire(button('a'), 'keydown', { key: 'Enter', repeat: false }).prevented, false);
});

test('dispose takes everything out of the page', () => {
  const { doc, root, other, board } = setup();
  board.update(three);
  board.dispose();
  assert.deepEqual(root.children, [other]);
  assert.deepEqual(doc.listeners, []);
});
