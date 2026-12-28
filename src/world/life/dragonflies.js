/**
 * @file A dragonfly or two that dart from place to place, hover, and sit a
 * while with their wings flat. In calm motion they sit.
 */

import { chance, drawing, turnAt } from './drawing.js';
import { KINDS, flightAt, makeDragonfly, paintDragonfly, restHeading } from './dragonfly.js';

const TURN_S = 8;
const HOVER_S = 0.45;
const BEAT = 60;

/**
 * @param {object} options
 * @param {[number, number][]} options.spots where they may sit: at least twice as many as there are dragonflies
 * @param {number[]} [options.kinds] one for each: 0 blue, 1 red
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function dragonflies({ spots, kinds = [0], size = 1, seed = 1 }) {
  const drawn = drawing((marks) => kinds.map((kind) => makeDragonfly(marks, KINDS[kind])));
  const order = spots.map((_, i) => i).sort((a, b) => chance(seed, a) - chance(seed, b));
  const gap = Math.floor(spots.length / kinds.length);
  const spot = (i, n) => spots[order[(((i * gap + n) % spots.length) + spots.length) % spots.length]];
  let shown = '';

  function paint(i, t, calm) {
    const { n, u } = calm ? { n: 0, u: TURN_S } : turnAt(t, (i * TURN_S) / kinds.length, TURN_S);
    const [ax, ay] = spot(i, n - 1);
    const [bx, by] = spot(i, n);
    const facing = bx >= ax ? 1 : -1;
    // The drawing is 1.2 of its own units: `size` is put on round it.
    const fly = drawn.parts[i];
    const rest = restHeading(facing);
    // By way of a point to the side, so that it stops in the air once.
    const side = (chance(seed, i, n) - 0.5) * 0.8 * size;
    const mid = [(ax + bx) / 2 - ((by - ay) / 3) + side * 0.3, (ay + by) / 2 + Math.abs(side)];
    const points = /** @type {[number, number, number][]} */ ([[ax, ay, 0], [mid[0], mid[1], 0], [bx, by, 0]]);
    const longest = Math.max(Math.hypot(mid[0] - ax, mid[1] - ay), Math.hypot(bx - mid[0], by - mid[1]));
    const dart = Math.max(0.42, longest / (3.5 * size));
    const flight = { points, t: u, dart, hover: HOVER_S, from: restHeading(facing), rest };
    const { at, heading, done } = flightAt(flight);
    const flying = !calm && !done;
    const [x, y] = flying ? at : [bx, by];
    paintDragonfly(drawn.array, fly, [x, y, i * 0.05], flying ? heading : rest, flying ? t * BEAT : null);
    scale(drawn.array, fly, x, y, size);
  }

  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      kinds.forEach((_, i) => paint(i, t, calm));
      drawn.done();
      return true;
    },
    dispose: drawn.dispose,
  };
}

/** Makes one dragonfly larger or smaller round where it is. */
function scale(array, fly, x, y, size) {
  if (size === 1) return;
  const pieces = [...fly.wings.flatMap((wing) => [wing.edge, wing.fill, wing.dot]), ...fly.parts];
  for (const { start, local } of pieces) {
    for (let v = start; v < start + local.length; v += 1) {
      array[v * 3] = x + (array[v * 3] - x) * size;
      array[v * 3 + 1] = y + (array[v * 3 + 1] - y) * size;
    }
  }
}
