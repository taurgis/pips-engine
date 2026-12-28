/** @file A flower bud that opens: a stem, and petals that go from a closed drop to an open flower. */

import { rim } from './butterfly.js';
import { write } from './sheet.js';

const INK = '#3b2a2f';

/** A bud: a stem, and petals that go from a closed drop to an open flower. */
export function makeBud(marks, colour) {
  const petal = [[0, 0], [0.04, 0.05], [0.034, 0.12], [0, 0.155], [-0.034, 0.12], [-0.04, 0.05]];
  const stem = marks.add([[-0.014, -0.18], [0.014, -0.18], [0.012, 0.01], [-0.012, 0.01]], '#4f8a36');
  const petals = Array.from({ length: 7 }, (_, i) => ({
    i, edge: marks.add(rim(petal), INK), fill: marks.add(petal, i % 2 ? colour : '#ffd9ea'),
  }));
  const cup = marks.add([[-0.055, 0.035], [0, -0.035], [0.055, 0.035], [0, 0.008]], '#3f8a3a');
  const heart = marks.add(Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785) * 0.04, Math.sin(i * 0.785) * 0.04]), '#ffc53d');
  return { stem, petals, cup, heart };
}

export function paintBud(array, parts, [ox, oy, oz], k) {
  const open = k * k * (3 - 2 * k);
  write(array, parts.stem, (x, y) => [ox + x, oy + y, oz]);
  for (const { i, edge, fill } of parts.petals) {
    const out = (i / 7) * Math.PI * 2;
    const up = (i - 3) * 0.13;
    let angle = out - Math.PI;
    angle = up + (angle - up) * open;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const long = 0.85 + 0.15 * open;
    const lay = (lift) => (x, y) => [ox + (x * c - y * s * long), oy + 0.01 + (x * s + y * c * long), oz + lift + i * 0.001];
    write(array, edge, lay(-0.002));
    write(array, fill, lay(0));
  }
  write(array, parts.cup, (x, y) => [ox + x * (1 - 0.3 * open), oy + y * (1 - 0.2 * open), oz + 0.012 - open * 0.02]);
  write(array, parts.heart, (x, y) => [ox + x * open, oy + 0.01 + y * open, oz + 0.014 * open - 0.01 * (1 - open)]);
}
