/**
 * @file The flat Pip on a button, and wherever else he is drawn small: the head
 * of the 3D fox from the front in a few colours, with the same eyes. The shapes
 * are data, so that a script that bakes an icon reads them without a page.
 */

import { CREAM, FUR, FUR_DARK, SCARF } from '../../fox/coat.js';
import { INK } from '../../look/ink.js';

/** @typedef {[string, Record<string, string|number>]} Shape an SVG element and its attributes */

const SVG = 'http://www.w3.org/2000/svg';
const edge = (width) => ({ stroke: INK, 'stroke-width': width, 'stroke-linejoin': 'round' });
const stroke = (colour, width) => ({ fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' });
/** @returns {Shape} */
const oval = (cx, cy, rx, ry, fill, more = {}) => ['ellipse', { cx, cy, rx, ry, fill, ...more }];
/** @returns {Shape} */
const path = (d, more) => ['path', { d, ...more }];

/** The viewBox the shapes are drawn for. */
export const PIP_BOX = '21 8 78 107';

/** @type {readonly Shape[]} Head and scarf, back to front. */
export const PIP_FACE = [
  // ears: cream inside, dark at the tip
  path('M27 47 28 9 53 28M93 47 92 9 67 28', { fill: FUR, ...edge(4) }),
  path('M31 38 31 16 48 29zM89 38 89 16 72 29z', { fill: CREAM }),
  path('M28.500 10 28.500 20 36.500 16zM91.500 10 91.500 20 83.500 16z', { fill: FUR_DARK }),
  // head, with the tufts of his cheeks
  path('M60 23C81 23 93 35 93 53c0 7 2 11 6 16l-7 2 3 6c-8 11-20 16-35 16S33 88 25 77l3-6-7-2c4-5 6-9 6-16 0-18 12-30 33-30z', { fill: FUR, ...edge(4) }),
  path('M23.500 69C32 62 44 61 50 67h20c6-6 18-5 26.500 2l-5 1.500 3 6C86 87 74 92 60 92S34 87 25.500 76.500l3-6z', { fill: CREAM }),
  oval(34, 72, 6, 3.6, '#ff8f86', { opacity: 0.75 }),
  oval(86, 72, 6, 3.6, '#ff8f86', { opacity: 0.75 }),
  // eyes, as in 3D: white, a tall dark middle and one spot of light
  oval(45, 54, 9, 11, '#fff', { transform: 'rotate(-10 45 54)' }),
  oval(75, 54, 9, 11, '#fff', { transform: 'rotate(10 75 54)' }),
  oval(46.5, 55.5, 6.4, 8.4, INK, { transform: 'rotate(-10 46.5 55.5)' }),
  oval(73.5, 55.5, 6.4, 8.4, INK, { transform: 'rotate(10 73.5 55.5)' }),
  ['circle', { cx: 49, cy: 52, r: 2.6, fill: '#fff' }],
  ['circle', { cx: 76, cy: 52, r: 2.6, fill: '#fff' }],
  path('M41 38q3-3 8-1M79 38q-3-3-8-1', stroke(FUR_DARK, 3)),
  // muzzle: the bridge between his eyes, the cream round his mouth, nose, smile
  path('M55 51c2-3 8-3 10 0l8 21c-4 8-22 8-26 0z', { fill: FUR }),
  path('M45 76c2-7 8-6 15-3 7-3 13-4 15 3-2 8-8 11-15 11s-13-3-15-11z', { fill: CREAM }),
  oval(60, 72.5, 6, 4.6, INK),
  path('M60 77v4M48.500 79.500c3 4 8 4 11.500 1.500 3.500 2.500 8.500 2.500 11.500-1.500', stroke(INK, 2.6)),
  // scarf: its end hangs in front, on the side it hangs on in 3D
  path('M37 89c14 8 32 8 46 0l3 9c-15 10-37 10-52 0z', { fill: SCARF, ...edge(4) }),
  path('M63 99c5-1 11-3 14-4 4 8 4 16-2 17.500s-11-4-12-13.500z', { fill: SCARF, ...edge(3.5) }),
];

/**
 * The shapes as markup, for a `<symbol>` in a page or a script that draws an icon.
 * @param {readonly Shape[]} [extras] what a game lays over him
 */
export function pipFaceMarkup(extras = []) {
  return [...PIP_FACE, ...extras]
    .map(([tag, attributes]) => `<${tag} ${Object.entries(attributes).map(([name, value]) => `${name}="${value}"`).join(' ')}/>`)
    .join('');
}

/**
 * Pip as an `<svg>` of a page. It says nothing to a screen reader: the button or
 * the picture around it has the name.
 * @param {{ className?: string, extras?: readonly Shape[], doc?: Document }} [how]
 */
export function pipFace({ className = 'pip-face', extras = [], doc = document } = {}) {
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', PIP_BOX);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.append(...[...PIP_FACE, ...extras].map(([tag, attributes]) => {
    const node = doc.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
    return node;
  }));
  return svg;
}
