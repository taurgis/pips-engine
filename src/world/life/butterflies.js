/**
 * @file A few butterflies that go from place to place: each sits with its wings
 * closed, some open them slowly to sun themselves, and then bounces on to the
 * next place. In calm motion they all sit still.
 */

import { KINDS, makeButterfly, paintButterfly } from './butterfly.js';
import { chance, drawing, turnAt } from './drawing.js';

const BEAT = 4.5;
const SPEED = 0.85;
const SUN_S = 3.6;
/** Every turn is this long: a flight, and then sitting. */
const TURN_S = 9;

/**
 * @param {object} options
 * @param {[number, number][]} options.spots where they may sit: at least twice as many as there are butterflies
 * @param {number[]} [options.kinds] one for each butterfly: 0 brimstone, 1 peacock, 2 white
 * @param {number} [options.size]
 * @param {number} [options.seed]
 */
export function butterflies({ spots, kinds = [0, 1], size = 1, seed = 1 }) {
  const drawn = drawing((marks) => kinds.map((kind) => makeButterfly(marks, KINDS[kind])));
  // The spots in a mixed order; each butterfly walks along it, far enough behind the next.
  const order = spots.map((_, i) => i).sort((a, b) => chance(seed, a) - chance(seed, b));
  const gap = Math.floor(spots.length / kinds.length);
  const spot = (i, n) => spots[order[(((i * gap + n) % spots.length) + spots.length) % spots.length]];
  let shown = '';

  function paint(i, t, calm) {
    const kind = KINDS[kinds[i]];
    const scale = kind.size * size;
    const { n, u } = calm ? { n: 0, u: TURN_S - 1 } : turnAt(t, (i * TURN_S) / kinds.length, TURN_S);
    const [ax, ay] = spot(i, n - 1);
    const [bx, by] = spot(i, n);
    const facing = bx >= ax ? 1 : -1;
    const length = Math.hypot(bx - ax, by - ay);
    const long = Math.min(TURN_S - SUN_S - 0.5, length / (SPEED * size) + 0.9);
    const z = i * 0.05;
    const parts = drawn.parts[i];
    if (!calm && u < long) {
      const k = u / long;
      const ease = k * k * (3 - 2 * k);
      const phase = t * BEAT * Math.PI * 2;
      const lift = Math.sin(ease * Math.PI);
      const high = Math.max(ay, by) + (0.35 + Math.min(0.5, (length / size) * 0.2)) * size;
      /** @type {[number, number, number]} */
      const at = [
        ax + (bx - ax) * ease + Math.sin(u * 5.3) * 0.06 * size * lift,
        // it dips as the wings come up, and bounces on its way
        ay + (by - ay) * ease + (high - Math.max(ay, by)) * lift
          - Math.sin(phase) * 0.035 * size * lift + Math.abs(Math.sin(u * 2.9)) * 0.08 * size * lift,
        z + 0.02 * lift,
      ];
      const shut = Math.max(0, 1 - u * 4, (k - 0.92) / 0.08);
      return paintButterfly(drawn, parts, { at, size: scale, angle: 0.55 + Math.sin(phase) * 0.75, shut, facing, tilt: -facing * 0.35 });
    }
    // At the end of its sitting some open their wings to the sun.
    const basking = !calm && kind.opens && chance(seed, i, n) < 0.5 ? Math.max(0, u - (TURN_S - SUN_S)) / SUN_S : 0;
    const bask = Math.sin(basking * Math.PI);
    const shut = 1 - Math.min(1, bask * 1.6);
    return paintButterfly(drawn, parts, {
      at: [bx, by + (0.06 + 0.04 * (1 - shut)) * scale, z + 0.03], size: scale, angle: 0.15 + (1 - bask) * 0.9, shut, facing, tilt: 0,
    });
  }

  return {
    object: drawn.mesh,
    update(t, calm = false) {
      const stamp = calm ? 'calm' : String(t);
      if (stamp === shown) return false;
      shown = stamp;
      let recoloured = false;
      kinds.forEach((_, i) => {
        recoloured = paint(i, t, calm) || recoloured;
      });
      drawn.done(recoloured);
      return true;
    },
    dispose: drawn.dispose,
  };
}
