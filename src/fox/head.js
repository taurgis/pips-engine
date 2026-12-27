/**
 * @file Pip's head: the ball, ears, eyes and blush of the figure of all Pip
 * games, cheek tufts swept back, a nose at the end of the longer muzzle that is
 * made with the skin (tools/pip-fox), and his mouth under it. All in the numbers
 * of the head; figure.js puts it on his neck.
 */

import { INK } from '../look/ink.js';
import { blob, ramp, surfaceZ } from '../look/geo.js';
import { CREAM, FUR, FUR_DARK } from './coat.js';

const fur = { dark: FUR_DARK, light: FUR };

/** The ball of his head. */
const BALL = { c: [0, 0.6, 0.03], r: [0.175, 0.148, 0.155] };

/** Puffy cheeks, a slightly flat top and a forehead that runs on into the muzzle. */
const rounded = (v, u) => {
  const low = Math.max(0, -u.y);
  v.x *= 1 + 0.16 * Math.sin(Math.min(1, low * 1.6) * Math.PI * 0.8) * Math.abs(u.x);
  if (u.y > 0.6) v.y -= (u.y - 0.6) * 0.02;
  if (u.z > 0 && u.y > 0) v.z *= 1 - 0.1 * u.z * u.y;
  if (u.y < -0.55) {
    const k = 1 - 0.1 * (-u.y - 0.55);
    v.x *= k;
    v.z *= k;
  }
};

const pointed = (v, u) => {
  const k = Math.max(0, u.y);
  v.x *= 1 - 0.82 * k ** 0.85;
  v.z *= 1 - 0.55 * k;
};

/** White cheeks and chin: the lower half of the face, widening to the sides. */
const face = (x, y, z, nx, ny, nz) => {
  const low = ramp(0.6, 0.545, y);
  const side = ramp(0.04, 0.1, Math.abs(x)) * ramp(0.625, 0.55, y);
  return Math.max(low * ramp(0.1, 0.5, nz), side * ramp(-0.1, 0.4, nz));
};

/** Where each bone of the head turns, in its numbers. */
export const JOINTS = Object.freeze({
  earL: [0.096, 0.69, 0], earR: [-0.096, 0.69, 0], gaze: [0, 0.628, 0.15], lids: [0, 0.628, 0.155], mouth: [0, 0.535, 0.19],
});

function ear(d, s) {
  const c = [0.1 * s, 0.77, 0];
  const rot = [-0.12, 0.28 * s, -0.26 * s];
  const tip = (x, y) => ramp(c[1] + 0.04, c[1] + 0.095, y);
  // The cream inside of it is painted on, so that it never cuts through the edge.
  const inner = (x, y, z, nx, ny, nz) => {
    const up = (y - c[1] + 0.095) / 0.17;
    const mid = c[0] + (y - c[1]) * 0.26 * s;
    const wide = 0.043 * (1 - 0.8 * Math.max(0, up)) ;
    return ramp(0.25, 0.6, nz) * ramp(1.15, 0.7, Math.abs(x - mid + 0.004 * s) / Math.max(0.004, wide)) * ramp(1, 0.85, up);
  };
  return [
    blob({ c, r: [0.064, 0.112, 0.032], seg: d.ear, shape: pointed, rot }, { ...fur, masks: [{ color: CREAM, w: inner }, { color: INK, w: tip }] }),
  ];
}

/** A cheek tuft: a soft point, swept back. */
const tuft = (d, s) => blob({
  c: [s * 0.162, 0.545, 0.012], r: [0.05, 0.038, 0.048], seg: d.small,
  shape: (v, u) => {
    const k = Math.max(0, u.x * s);
    v.y *= 1 - 0.7 * k;
    v.z *= 1 - 0.7 * k;
    v.y -= 0.008 * k;
    v.z -= 0.014 * k;
  },
  rot: [0, s * 0.3, -s * 0.3],
}, CREAM);

const sides = [-1, 1];

/**
 * The parts of his head by the bone that carries them: `inked` get an ink line, `plain` do not.
 * The ball of his head comes on its own: it wears the face.
 * @param {typeof import('../look/geo.js').PIP_DETAIL['high']} d
 * @returns {{ inked: [string, import('three').BufferGeometry[]][], plain: [string, import('three').BufferGeometry[]][],
 *             ball: import('three').BufferGeometry }}
 */
export function headParts(d) {
  /** @type {[string, import('three').BufferGeometry[]][]} */
  const ball = blob({ c: BALL.c, r: BALL.r, seg: d.big, shape: rounded }, { ...fur, gradient: 0.55, masks: [{ color: CREAM, w: face }] });
  const nose = blob({ c: [0, 0.574, 0.305], r: [0.028, 0.022, 0.022], seg: d.small }, INK);
  const mouth = [
    blob({ c: [0, 0.516, 0.232], r: [0.03, 0.024, 0.048], seg: d.small }, '#6d2a2b'),
    blob({ c: [0, 0.502, 0.245], r: [0.02, 0.01, 0.034], seg: d.tiny }, '#ff8f86'),
  ];
  /** @type {[string, import('three').BufferGeometry[]][]} */
  const inked = [['head', sides.map((s) => tuft(d, s))], ['earL', ear(d, 1)], ['earR', ear(d, -1)]];
  // His eyes as they always were, only rounder: the bones squash them when they shut (figure.js).
  const eyes = sides.map((s) => {
    const x = 0.07 * s;
    return blob({ c: [x, 0.63, surfaceZ(BALL, x, 0.628, 0.015)], r: [0.043, 0.05, 0.016], seg: d.eye, rot: [0, s * 0.34, 0] }, '#ffffff');
  });
  const pupils = sides.flatMap((s) => {
    const x = 0.07 * s;
    const z = surfaceZ(BALL, x, 0.628, 0.012);
    const rot = [0, s * 0.34, 0];
    return [
      blob({ c: [x, 0.627, z + 0.008], r: [0.031, 0.04, 0.018], seg: d.eye, rot }, INK),
      blob({ c: [x + 0.01, 0.644, z + 0.027], r: [0.012, 0.013, 0.006], seg: d.small, rot }, '#ffffff'),
    ];
  });
  /** @type {[string, import('three').BufferGeometry[]][]} */
  const plain = [['head', [nose]], ['lids', eyes], ['gaze', pupils], ['mouth', mouth]];
  return { inked, plain, ball };
}
