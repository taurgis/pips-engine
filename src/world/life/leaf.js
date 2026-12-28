/**
 * @file Autumn leaves (maple, oak, beech, about 0.2 long) and how one falls, as
 * flat things do: it swings from side to side, tips into each swing and hangs a
 * moment at the end of it, where it can even rise a little; some tumble over and
 * over instead (sources: docs/progress/B3b.md).
 */

import { write } from './sheet.js';

/** @typedef {[number, number, number]} At */

export const INK = '#4a2a1a';
export const COLOURS = ['#e0451f', '#f08a14', '#f7c21c', '#b8531a', '#d9641a', '#c9a018'];
/** World units a second, straight down. */
export const SPEED = 0.42;

/** @type {[number, number][][]} */
export const LEAVES = [
  [[0, -0.075], [0.03, -0.045], [0.095, -0.05], [0.066, -0.005], [0.11, 0.045], [0.045, 0.04], [0.035, 0.075], [0, 0.125],
    [-0.035, 0.075], [-0.045, 0.04], [-0.11, 0.045], [-0.066, -0.005], [-0.095, -0.05], [-0.03, -0.045]],
  [[0, -0.1], [0.036, -0.062], [0.026, -0.03], [0.07, -0.008], [0.045, 0.022], [0.075, 0.06], [0.035, 0.075], [0.038, 0.11], [0, 0.128],
    [-0.038, 0.11], [-0.035, 0.075], [-0.075, 0.06], [-0.045, 0.022], [-0.07, -0.008], [-0.026, -0.03], [-0.036, -0.062]],
  [[0, -0.095], [0.045, -0.055], [0.066, 0], [0.056, 0.05], [0.028, 0.09], [0, 0.115], [-0.028, 0.09], [-0.056, 0.05], [-0.066, 0], [-0.045, -0.055]],
];

/** A little bigger than the outline. */
export const grow = (outline, by) => outline.map(([x, y]) => {
  const length = Math.hypot(x, y) || 1;
  return [x + (x / length) * by, y + (y / length) * by];
});

/** A leaf: its rim, its blade and its midrib. */
export function makeLeaf(marks, kind, colour) {
  const outline = LEAVES[kind];
  return [
    marks.add(grow(outline, 0.011), INK), marks.add(outline, colour),
    marks.add([[-0.006, -0.1], [0.006, -0.1], [0.002, 0.08], [-0.002, 0.08]], '#8a4410'),
  ];
}

/** Writes a leaf turned by `turn`, seen `wide` of its full width. */
export function paintLeaf(array, leaf, [ox, oy, oz], turn, wide, size) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  leaf.forEach((piece, i) => write(array, piece, (x, y) => {
    const u = x * wide * size;
    const v = y * size;
    return [ox + u * c - v * s, oy + u * s + v * c, oz + i * 0.0008];
  }));
}

/** Where a falling leaf is, and how it is turned, `t` seconds after it let go. */
export function fallingAt({ x, top, z, phase, sway, tumbles, side }, t) {
  if (tumbles) {
    // Over and over, drifting one way.
    return { at: /** @type {At} */ ([x + side * t * 0.22 + Math.sin(t * 2) * 0.04, top - t * SPEED * 1.2, z]), turn: side * -t * 4.2, wide: 0.9 };
  }
  const w = 2.4;
  const swing = Math.sin(t * w + phase);
  const lean = Math.cos(t * w + phase);
  // It hangs, and even lifts a little, at the end of each swing.
  return {
    at: /** @type {At} */ ([x + swing * sway, top - t * SPEED + swing * swing * 0.12, z]),
    turn: -lean * 0.7,
    wide: 0.45 + 0.55 * Math.abs(Math.cos(t * w * 0.5 + phase)),
  };
}
