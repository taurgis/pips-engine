/**
 * @file The ring of the keyboard: a mark that the arrows move from one stop on
 * the board to the next, where a finger would tap. The stops are points of the
 * screen. What Enter does there is the game's. The game imports `ring.css` with
 * the mark.
 */

export const ARROWS = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] };
/** How much a step sideways of the arrow counts against one along it. */
const ASIDE = 2;

/** @typedef {{ x: number, y: number }} Point */

/**
 * The stop the ring goes to: the nearest one the arrow points at, else the one
 * farthest back, so that pressing on goes round.
 *
 * @template {Point} T
 * @param {T[]} stops
 * @param {Point} at
 * @param {number[]} way one of `ARROWS`
 * @param {{ level?: number }} [options] pixels two stops may differ and still stand in one column or
 *   row: more where the camera looks a little from above
 * @returns {T|Point}
 */
export function nextStop(stops, at, [dx, dy], { level = 0.5 } = {}) {
  let best = null;
  let cost = Infinity;
  let back = null;
  let far = -0.5;
  for (const stop of stops) {
    const along = (stop.x - at.x) * dx + (stop.y - at.y) * dy;
    const aside = Math.abs((stop.x - at.x) * dy - (stop.y - at.y) * dx);
    if (along > level && along + aside * ASIDE < cost) {
      best = stop;
      cost = along + aside * ASIDE;
    }
    if (-along - aside / 1000 > far) {
      back = stop;
      far = -along - aside / 1000;
    }
  }
  return best ?? back ?? at;
}

/**
 * The stop beside this one that the arrow points at, or null at the edge.
 *
 * @param {Point[]} stops @param {Point} at @param {number[]} way @param {{ level?: number }} [options]
 */
export function beside(stops, at, way, options) {
  const next = nextStop(stops, at, way, options);
  return (next.x - at.x) * way[0] + (next.y - at.y) * way[1] > 0.5 ? next : null;
}

/**
 * The stop the ring stands on, or the nearest: a camera may have moved.
 *
 * @template {Point} T @param {T[]} stops @param {Point} at @returns {T}
 */
export function nearest(stops, at) {
  const off = (/** @type {Point} */ stop) => Math.hypot(stop.x - at.x, stop.y - at.y);
  return stops.reduce((best, stop) => (off(stop) < off(best) ? stop : best));
}

/**
 * A plain button of the screen of a level, not one of a card or a dialog: the
 * arrows may leave it.
 *
 * @param {any} target what has the focus
 * @param {string} [selector] which buttons those are
 * @returns {HTMLElement|null}
 */
export function playButton(target, selector = '.play button') {
  const button = target?.closest?.(selector);
  return button && !button.getAttribute('role') && !button.closest('[role="dialog"]') ? button : null;
}

/** The ring, on the page and out of sight. @param {Document} document */
export function createMark(document) {
  const mark = document.createElement('div');
  mark.className = 'tap-mark';
  mark.hidden = true;
  mark.setAttribute('aria-hidden', 'true');
  document.body.appendChild(mark);
  return mark;
}

/** Stands the ring on a point and shows it. @param {HTMLElement} mark @param {Point} point */
export function putMark(mark, { x, y }) {
  mark.style.left = `${x}px`;
  mark.style.top = `${y}px`;
  mark.hidden = false;
}
