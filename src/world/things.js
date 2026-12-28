/**
 * @file Whole things far off, made of the shapes of `paint.js`: trees, houses,
 * corals, rocks. One table of them, so that every game paints from the same and
 * takes only what it names. Each is `(made, at, size, colour, haze, how?)`:
 * `made` a `soup()`, `at` where its foot is, `size` its height or so, in the
 * units of the land. The colours of its own parts (a trunk, a lit window) are
 * fixed.
 */

import { Color } from 'three';
import { arch, branches, dome, post, ribbon, spike } from './paint.js';

/**
 * A heap of leaves with an uneven edge. The light side turns to a paler green and
 * not to white, so that a crown does not look grey.
 */
function crown(made, [x, y, z], [rx, ry], colour, h) {
  const base = new Color(colour);
  const light = base.clone().lerp(new Color('#74b060'), 0.3);
  const dark = base.clone().multiplyScalar(0.72);
  const n = 13;
  const at = (i) => {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + Math.sin(a * 5 + x * 7) * 0.09 + Math.sin(a * 3 + y * 11) * 0.07;
    return [x + Math.cos(a) * rx * wob, y + Math.sin(a) * ry * wob * (Math.sin(a) < 0 ? 0.6 : 1), z];
  };
  const toLight = (i) => {
    const a = (i / n) * Math.PI * 2;
    const k = -Math.cos(a) * 0.5 + Math.sin(a) * 0.8;
    return k > 0 ? base.clone().lerp(light, Math.min(1, k)) : base.clone().lerp(dark, Math.min(1, -k));
  };
  const middle = [x - rx * 0.2, y + ry * 0.25, z + 0.06];
  for (let i = 0; i < n; i += 1) made.tri(at(i), at(i + 1), middle, [toLight(i), toLight(i + 1), base.clone().lerp(light, 0.45)], h);
}

/** A broad tree of three heaps of leaves, for dusk and night. */
export function tree(made, [x, y, z], s, colour, h) {
  post(made, [x, y, z], [s * 0.06, s * 0.5], '#3c322c', h);
  crown(made, [x - s * 0.2, y + s * 0.5, z + 0.02], [s * 0.34, s * 0.34], colour, h);
  crown(made, [x + s * 0.22, y + s * 0.55, z + 0.03], [s * 0.32, s * 0.32], colour, h);
  crown(made, [x, y + s * 0.76, z + 0.04], [s * 0.38, s * 0.36], colour, h);
}

/** A willow with hanging boughs. */
export function willow(made, [x, y, z], s, colour, h) {
  post(made, [x, y, z], [s * 0.05, s * 0.5], '#383028', h);
  crown(made, [x, y + s * 0.66, z + 0.03], [s * 0.56, s * 0.36], colour, h);
  for (const k of [-0.46, -0.3, -0.12, 0.1, 0.28, 0.47]) ribbon(made, [x + k * s, y + s * 0.66, z + 0.05], [s * 0.05, -s * (0.34 + Math.abs(k) * 0.2)], colour, h, k * 9);
}

/** Half a ball of leaves in daylight: a lighter green where the sun is, never grey. */
export function leaves(made, [x, y, z], [rx, ry], colour, h, n = 9) {
  const base = new Color(colour);
  const sun = new Color('#d8f58a');
  const rings = 3;
  const at = (i, j) => {
    const a = Math.PI * (1 - i / n);
    const r = 1 - (j / rings) ** 1.6;
    const [px, py] = [Math.cos(a) * r, Math.sin(a) * r];
    const wob = 1 + Math.sin(a * 5 + x) * 0.05;
    const light = Math.max(-0.4, Math.min(0.6, -px * 0.6 + py * 0.7 - 0.2));
    const c = light >= 0 ? base.clone().lerp(sun, light) : base.clone().multiplyScalar(1 + light);
    return { p: [x + px * rx * wob, y + py * ry * wob, z + (1 - r) * 0.3], c };
  };
  for (let j = 0; j < rings; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      made.quad(a.p, d.p, c.p, b.p, [a.c, d.c, c.c, b.c], h);
    }
  }
}

/** A round tree on its trunk in daylight. @param {string[]} colours three greens */
export function sunTree(made, [x, y, z], s, colours, h) {
  post(made, [x, y, z], [0.13 * s, 0.9 * s], '#9a6b45', h);
  leaves(made, [x - 0.4 * s, y + 0.7 * s, z + 0.02], [0.6 * s, 0.8 * s], colours[1], h);
  leaves(made, [x + 0.42 * s, y + 0.66 * s, z + 0.03], [0.58 * s, 0.74 * s], colours[0], h);
  leaves(made, [x, y + 0.95 * s, z + 0.05], [0.72 * s, 0.98 * s], colours[2], h);
}

/** A clump of reeds with one bulrush. */
export function reed(made, [x, y, z], s, colour, h) {
  for (const [dx, k] of [[-0.12, 0.7], [0, 1], [0.13, 0.8]]) ribbon(made, [x + dx * s, y, z], [s * 0.035, s * k * 0.7], colour, h, x + dx * 20);
  post(made, [x + s * 0.05, y, z + 0.02], [s * 0.015, s * 0.62], colour, h);
  dome(made, [x + s * 0.05, y + s * 0.6, z + 0.03], [s * 0.05, s * 0.18], '#6c3e2a', h, 5);
}

/** A branching coral, or a bare bush. */
export function coral(made, [x, y, z], s, colour, h) {
  branches(made, [x, y, z], s, colour, h);
}

/** A mushroom with dots. */
export function shroom(made, [x, y, z], s, colour, h) {
  post(made, [x, y - 0.1, z], [s * 0.1, s * 0.62], '#8c7a9c', h, s * 0.05);
  dome(made, [x + s * 0.05, y + s * 0.42, z + 0.03], [s * 0.45, s * 0.42], colour, h, 10);
  for (const [dx, dy, r] of [[-0.18, 0.18, 0.06], [0.04, 0.26, 0.07], [0.2, 0.12, 0.05]]) dome(made, [x + (0.05 + dx) * s, y + (0.42 + dy) * s, z + 0.05], [r * s, r * s], '#b8a8c4', h, 5);
}

/** A fir with snow on it. */
export function fir(made, [x, y, z], s, colour, h) {
  for (const [k, w, t] of [[0, 0.34, 0.5], [0.25, 0.27, 0.45], [0.5, 0.19, 0.42]]) {
    spike(made, [x, y + k * s, z + k * 0.05], [w * s, t * s], colour, h);
    dome(made, [x, y + (k + t * 0.62) * s, z + k * 0.05 + 0.01], [w * s * 0.36, s * 0.07], '#8ea2c2', h, 5);
  }
}

/** A cottage with a lit door. */
export function house(made, [x, y, z], s, colour, h) {
  post(made, [x, y, z], [s * 0.42, s * 0.5], colour, h);
  spike(made, [x, y + s * 0.46, z + 0.02], [s * 0.56, s * 0.42], '#57303c', h);
  dome(made, [x - s * 0.02, y + s * 0.12, z + 0.04], [s * 0.1, s * 0.22], '#ffd98a', h * 0.2, 6);
}

/** A town house with a gable, a chimney and two lit windows. */
export function gable(made, [x, y, z], s, colour, h) {
  post(made, [x, y - 0.2, z], [s * 0.42, s * 0.62], '#604860', h);
  spike(made, [x, y + s * 0.38, z + 0.02], [s * 0.52, s * 0.5], colour, h);
  post(made, [x + s * 0.24, y + s * 0.5, z + 0.03], [s * 0.05, s * 0.3], '#744e40', h);
  for (const dx of [-0.18, 0.12]) dome(made, [x + dx * s, y + s * 0.12, z + 0.04], [s * 0.07, s * 0.17], '#eeb860', h * 0.2, 6);
}

/** A tower with a pointed roof and a lit window. */
export function tower(made, [x, y, z], s, colour, h) {
  post(made, [x, y - 0.2, z], [s * 0.13, s * 0.75], colour, h);
  spike(made, [x, y + s * 0.52, z + 0.02], [s * 0.19, s * 0.34], '#4c3460', h);
  dome(made, [x, y + s * 0.34, z + 0.04], [s * 0.05, s * 0.1], '#ffe09a', h * 0.2, 6);
}

/** A sailing boat. */
export function sail(made, [x, y, z], s, colour, h) {
  dome(made, [x, y + s * 0.02, z], [s * 0.34, -s * 0.12], '#7c4a3a', h, 7);
  spike(made, [x + s * 0.05, y + s * 0.04, z + 0.01], [s * 0.26, s * 0.72], colour, h, -s * 0.05);
}

/** A lighthouse with its lamp. */
export function beam(made, [x, y, z], s, colour, h) {
  post(made, [x, y, z], [s * 0.12, s * 0.8], colour, h);
  post(made, [x, y + s * 0.3, z + 0.01], [s * 0.115, s * 0.16], '#a84e44', h);
  dome(made, [x, y + s * 0.8, z + 0.02], [s * 0.13, s * 0.18], '#ffe9a0', 0, 7);
}

/** Three crystals. */
export function gem(made, [x, y, z], s, colour, h) {
  spike(made, [x, y - 0.1, z], [s * 0.2, s * 0.95], colour, h, s * 0.08);
  spike(made, [x + s * 0.26, y - 0.1, z + 0.02], [s * 0.14, s * 0.55], colour, h, s * 0.12);
  spike(made, [x - s * 0.24, y - 0.1, z + 0.02], [s * 0.13, s * 0.45], colour, h, -s * 0.1);
}

/** A cloud that lies on the land. */
export function puff(made, [x, y, z], s, colour, h) {
  for (const [dx, r] of [[-0.4, 0.34], [0.38, 0.36], [0, 0.5]]) dome(made, [x + dx * s, y - s * 0.12, z + r * 0.1], [s * r, s * r * 1.05], colour, h, 9);
}

/** A boulder. */
export function rock(made, at, s, colour, h) {
  dome(made, at, [s, s * 0.8], colour, h);
}

/** Two points of rock or ice, one behind the other. */
export function shards(made, at, s, colour, h) {
  spike(made, at, [s * 0.36, s * 1.25], colour, h, s * 0.12);
  spike(made, [at[0] + s * 0.4, at[1], at[2] + 0.1], [s * 0.24, s * 0.7], colour, h);
}

/** A tall weed. */
export function weed(made, at, s, colour, h) {
  ribbon(made, at, [0.13 + s * 0.03, s], colour, h, at[0]);
}

/** An arch of rock. */
export function stoneArch(made, at, s, colour, h) {
  arch(made, at, [s, s * 0.85], colour, h);
}

/**
 * A post or a mast, `wide` to each side, `lean` to the right at its top.
 * @param {any} made @param {any} at x, y, z of its foot @param {number} s its height @param {string} colour @param {number} h haze
 * @param {{ wide?: number, lean?: number, glow?: string | null }} [how] `glow`: a light on top, of that colour
 */
export function pole(made, at, s, colour, h, { wide = 0.12, lean = 0, glow = null } = {}) {
  post(made, at, [wide, s], colour, h, lean, glow);
}
