/**
 * Holds what was drawn (sheet.js) against what it looked like before
 * (expected.json). Loose enough for two browsers that round differently,
 * tight enough for a figure that is missing, empty, or looks different.
 */

/** A block of 10 x 10 pixels differs when its mean colour moves this far, of 255, in any channel. */
export const BLOCK_STEP = 24;
/** So many blocks may differ: an edge can fall on the other side of a pixel. */
export const BLOCKS_ALLOWED = 1;
/** So much of what is covered may move to another tone. */
export const TONE_STEP = 0.03;
/** Less than this part of a cell covered is an empty picture. */
const EMPTY = 0.02;

/** How far apart two coarse pictures are: the number of blocks over the step, and the largest step. */
export function blocksApart(was, is) {
  const [a, b] = [was, is].map((grid) => Buffer.from(grid, 'base64'));
  let over = 0;
  let worst = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 3) {
    const step = Math.max(...[0, 1, 2].map((c) => Math.abs((a[i + c] ?? 0) - (b[i + c] ?? 0))));
    worst = Math.max(worst, step);
    if (step > BLOCK_STEP) over++;
  }
  return { over, worst };
}

/** What is wrong with one cell, in words; an empty list when nothing is. */
function faults(was, is) {
  if (is.cover < EMPTY) return ['nothing is drawn'];
  const wrong = [];
  if (Math.abs(is.cover - was.cover) > Math.max(0.015, was.cover * 0.1)) wrong.push(`covers ${is.cover} of the cell, was ${was.cover}`);
  // A line of a pixel or two is counted very differently from browser to browser: only ink that is gone, or twice over, counts.
  if (Math.abs(is.ink - was.ink) > Math.max(60, was.ink * 0.45)) wrong.push(`${is.ink} pixels of ink, was ${was.ink}`);
  if (was.shade !== undefined && Math.abs(is.shade - was.shade) > Math.max(60, was.shade * 0.35)) wrong.push(`${is.shade} pixels of shadow on the floor, was ${was.shade}`);
  const moved = Math.max(...was.tones.map((part, i) => Math.abs(part - is.tones[i])));
  if (moved > TONE_STEP) wrong.push(`lit differently: ${Math.round(moved * 100)}% of it has another tone`);
  const { over, worst } = blocksApart(was.grid, is.grid);
  if (over > BLOCKS_ALLOWED) wrong.push(`looks different in ${over} blocks, by up to ${worst}`);
  return wrong;
}

/**
 * @param {Record<string, any>} expected by cell name @param {Record<string, any>} found
 * @returns {{ wrong: Map<string, string>, worst: number }} `worst`: the largest step of any block, to set the limits by
 */
export function judge(expected, found) {
  const wrong = new Map();
  let worst = 0;
  for (const name of new Set([...Object.keys(expected), ...Object.keys(found)])) {
    const was = expected[name];
    const is = found[name];
    if (!is) wrong.set(name, 'is not drawn any more');
    else if (!was) wrong.set(name, 'is new: run npm run draw -- --update');
    else {
      worst = Math.max(worst, blocksApart(was.grid, is.grid).worst);
      const said = faults(was, is);
      if (said.length) wrong.set(name, said.join('; '));
    }
  }
  return { wrong, worst };
}
