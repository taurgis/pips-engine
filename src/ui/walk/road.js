/** The winding way of a map, in pieces that meet from row to row. */

const SVG = 'http://www.w3.org/2000/svg';
/** Steps of the way in one row. */
const STEPS = 12;
/** The point in the middle of a row, where its stop is. */
export const MIDDLE = STEPS / 2 + 1;

/** Where the way is, 0 to 100 from the left, `s` parts from its start: it passes
 *  the stops in the middle, to the right, in the middle and to the left. */
export const bend = (s) => 50 + 23 * Math.sin((s * Math.PI) / 2);

/** The places of the way across one row, the `i`-th from the bottom: from one step
 *  below its edge to one above the top, so that rows meet. */
export const acrossRow = (i) => Array.from({ length: STEPS + 3 }, (_, k) => bend(i - 0.5 + (k - 1) / STEPS));

function node(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

/**
 * A piece of one row of the way. It stretches with its row, which cuts off what
 * goes past its edges.
 * @param {number[]} across where the whole row is, 0 to 100 from the left, at even steps upward
 * @param {{ from?: number, to?: number, lit?: boolean, layers: string[] }} piece the points it
 *   runs between, both included; `layers`: its strokes from the lowest up, each `home-path-<name>`
 */
export function road(across, { from = 0, to = across.length - 1, lit = false, layers }) {
  const step = 100 / (across.length - 3);
  const point = (k) => `${across[k].toFixed(1)} ${(100 - (k - 1) * step).toFixed(1)}`;
  const d = Array.from({ length: to - from + 1 }, (_, i) => `${i ? 'L' : 'M'}${point(from + i)}`).join(' ');
  const svg = node('svg', { viewBox: '0 0 100 100', class: lit ? 'home-path is-lit' : 'home-path', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  svg.append(...layers.map((name) => node('path', {
    d, fill: 'none', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: `home-path-${name}`,
  })));
  return svg;
}
