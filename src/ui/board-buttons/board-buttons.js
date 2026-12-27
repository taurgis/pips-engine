/**
 * @file Real, named buttons over a board that is drawn on a canvas, so that a
 * switch, a screen reader and the Tab key can play. Nobody sees them and no
 * finger hits them (`board-buttons.css`): a child who plays with a finger
 * notices nothing.
 *
 * The game says where the buttons are and what they are called, and does what a
 * press asks. The game also imports `board-buttons.css`, and draws the ring.
 */

import { createTwice } from './twice.js';

/** A button is at least this big, in CSS px, where there is room for it. */
const SMALLEST = 48;
/** And never smaller than this, however close the places lie (WCAG 2.2, target size). */
const TINIEST = 24;
/** A button that moved less than this has not moved. */
const STILL = 0.5;

/**
 * One place that can be tapped now. `x` and `y` are the middle of the thing, in
 * CSS px of the window. `id` stays the same for as long as it is the same place,
 * so that the focus stays on it. `name` says where it is, what is there and what
 * it can do, and never gives away the solution.
 * @typedef {{ id: string, x: number, y: number, name: string, size?: number }} Stop
 */

/**
 * @typedef {Object} Options
 * @property {HTMLElement} root the buttons go first in it, before every other button of the page
 * @property {Element} surface where the fingers play: the canvas
 * @property {() => string} label the name of the group of buttons, such as "Board"
 * @property {(id: string) => void} press do what a tap on this place does
 * @property {(stop: Stop|null, fresh: boolean) => void} [ring] put the game's focus ring on a stop,
 *   null to take it away; `fresh` when the focus has just come there, false when the ring only
 *   comes back or moves
 * @property {() => boolean} [busy] something on the board still moves: a press waits for it
 * @property {() => void} [hurry] a press is waiting: the game may let what moves go by quicker
 *   (`feel/hurry.js`)
 * @property {(id: string) => string} [say] after a press, once the board rests: what happened,
 *   in one short sentence, or '' for nothing
 * @property {() => number} [now] milliseconds, for tests
 */

/** @param {Options} options */
export function createBoardButtons({
  root, surface, label, press, ring = () => {}, busy = () => false, hurry = () => {}, say = () => '', now = () => performance.now(),
}) {
  const doc = root.ownerDocument;
  const group = doc.createElement('div');
  group.className = 'board-buttons';
  // A named region and not a plain group: what stands outside every landmark is easy to miss.
  group.setAttribute('role', 'region');
  group.hidden = true;
  const status = doc.createElement('div');
  status.className = 'board-status';
  status.setAttribute('role', 'status');
  root.insertBefore(group, root.firstChild);
  root.insertBefore(status, group.nextSibling);

  /** @type {Map<string, { node: HTMLButtonElement, stop: Stop, size: number }>} */
  const buttons = new Map();
  /** The ids in the order of the page. @type {string[]} */
  let order = [];
  /** The button that has the focus, and whether its ring is new. @type {{ id: string, fresh: boolean }|null} */
  let focused = null;
  /** Where the ring is. @type {{ x: number, y: number }|null} */
  let ringed = null;
  /** A press that waits for the board to rest. @type {string|null} */
  let kept = null;
  /** A press whose outcome has not been said. @type {string|null} */
  let told = null;
  const twice = createTwice({ doc, surface, now });

  function unring() {
    if (!ringed) return;
    ringed = null;
    ring(null, false);
  }

  function showRing() {
    const entry = focused && buttons.get(focused.id);
    if (!entry || busy()) return;
    const { x, y } = entry.stop;
    if (ringed && Math.abs(ringed.x - x) < STILL && Math.abs(ringed.y - y) < STILL) return;
    ringed = { x, y };
    const { fresh } = focused;
    focused.fresh = false;
    ring(entry.stop, fresh);
  }

  /** @param {string} id */
  function act(id) {
    kept = null;
    // Emptied, so that the same sentence a second time is read a second time.
    status.textContent = '';
    told = id;
    // The game may take its ring away as it acts; it comes back when the board rests.
    ringed = null;
    if (focused) focused.fresh = false;
    press(id);
  }

  /** @param {string} id */
  function make(id) {
    const node = doc.createElement('button');
    node.type = 'button';
    node.className = 'board-button';
    const entry = { node, stop: /** @type {Stop} */ ({ id, x: NaN, y: NaN, name: '' }), size: SMALLEST };
    node.addEventListener('click', () => {
      // A screen reader may send a click and a touch for one double tap.
      if (twice.pressed(entry.stop, entry.size)) return;
      if (!busy()) act(id);
      else {
        kept = id;
        hurry();
      }
    });
    node.addEventListener('focus', () => {
      focused = { id, fresh: true };
      ringed = null;
      showRing();
    });
    node.addEventListener('blur', () => {
      if (focused?.id !== id) return;
      focused = null;
      unring();
    });
    // A key that is held down presses once.
    node.addEventListener('keydown', (event) => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    });
    return entry;
  }

  /** As big as it asks, but not over a neighbour and not off the window.
   *  @param {Stop} stop @param {Stop[]} all */
  function sizeOf(stop, all) {
    let size = Math.max(SMALLEST, stop.size ?? SMALLEST);
    // Two squares clear each other when their middles are a side apart, along or across.
    for (const other of all) {
      if (other !== stop) size = Math.min(size, Math.max(Math.abs(stop.x - other.x), Math.abs(stop.y - other.y)));
    }
    const view = doc.defaultView;
    if (view) size = Math.min(size, 2 * stop.x, 2 * stop.y, 2 * (view.innerWidth - stop.x), 2 * (view.innerHeight - stop.y));
    return Math.max(TINIEST, Math.floor(size));
  }

  /** @param {{ node: HTMLButtonElement, stop: Stop, size: number }} entry @param {Stop} next @param {number} size */
  function write(entry, next, size) {
    const { node, stop } = entry;
    if (Math.abs(stop.x - next.x) >= STILL || Math.abs(stop.y - next.y) >= STILL || entry.size !== size
      || Number.isNaN(stop.x)) {
      entry.size = size;
      node.style.left = `${next.x - size / 2}px`;
      node.style.top = `${next.y - size / 2}px`;
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
    }
    if (stop.name !== next.name) node.setAttribute('aria-label', next.name);
    entry.stop = { ...next };
  }

  /** Put the buttons in this order without moving the one with the focus, which would lose it. */
  function arrange(/** @type {string[]} */ ids) {
    if (ids.length === order.length && ids.every((id, i) => id === order[i])) return;
    const nodes = ids.map((id) => /** @type {{ node: HTMLButtonElement }} */ (buttons.get(id)).node);
    const at = focused ? ids.indexOf(focused.id) : -1;
    if (at < 0) nodes.forEach((node) => group.appendChild(node));
    else {
      nodes.slice(0, at).forEach((node) => group.insertBefore(node, nodes[at]));
      nodes.slice(at + 1).forEach((node) => group.appendChild(node));
    }
    order = ids;
  }

  /** @param {Stop[]} stops every place that can be tapped now, in reading order */
  function update(stops) {
    const ids = stops.map((stop) => stop.id);
    for (const stop of stops) {
      let entry = buttons.get(stop.id);
      if (!entry) {
        entry = make(stop.id);
        buttons.set(stop.id, entry);
        group.appendChild(entry.node);
        order = [...order, stop.id];
      }
      write(entry, stop, sizeOf(stop, stops));
    }

    group.hidden = !stops.length;
    const gone = order.filter((id) => !ids.includes(id));
    // The one with the focus goes away: the next in reading order gets it, before it is removed.
    if (focused && gone.includes(focused.id) && ids.length) {
      const next = buttons.get(ids[Math.min(order.indexOf(focused.id), ids.length - 1)]);
      next?.node.focus();
    }
    for (const id of gone) {
      const entry = buttons.get(id);
      buttons.delete(id);
      entry?.node.remove();
      if (focused?.id === id) {
        focused = null;
        unring();
      }
    }
    order = order.filter((id) => buttons.has(id));
    arrange(ids);

    if (stops.length) {
      const name = label();
      if (group.getAttribute('aria-label') !== name) group.setAttribute('aria-label', name);
    }

    if (kept !== null && !busy()) {
      if (buttons.has(kept)) act(kept);
      else kept = null;
    } else if (told !== null && !busy()) {
      const text = say(told);
      told = null;
      if (text) status.textContent = text;
    }
    showRing();
  }

  return {
    update,
    dispose() {
      unring();
      twice.dispose();
      group.remove();
      status.remove();
      buttons.clear();
    },
  };
}
