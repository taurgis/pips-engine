/**
 * Timing. A screen shows at most 60 (or 120) pictures a second, so the time from
 * one to the next says little on a fast device. To know what a picture costs, it
 * is drawn several times in one go, and after each one a pixel is read back:
 * that makes the browser wait until the graphics chip has really drawn it.
 */

/** Milliseconds of drawing asked for between two pictures of the screen; a clock in steps of 1 ms is then 2.5% off. */
const BATCH_MS = 40;
const MOST = 80;

export class Stopped extends Error {}

const now = () => window.performance.now();

/** Waits for the next picture of the screen. Fails when the run was stopped. */
function nextFrame(state) {
  return new Promise((resolve, reject) => {
    window.requestAnimationFrame((time) => (state.stopped ? reject(new Stopped()) : resolve(time)));
  });
}

/** @returns {Promise<number[]>} milliseconds from one picture of the screen to the next */
export async function intervals(state, ms, draw = () => {}) {
  const out = [];
  draw();
  const start = await nextFrame(state);
  let last = start;
  while (last - start < ms) {
    draw();
    const time = await nextFrame(state);
    out.push(time - last);
    last = time;
  }
  return out;
}

/**
 * @param {{ stopped: boolean }} state
 * @param {number} ms how long to go on
 * @param {() => void} picture draws one picture and waits for it
 * @returns {Promise<number[]>} milliseconds per picture, one number per batch
 */
export async function costs(state, ms, picture) {
  const out = [];
  let count = 1;
  // The first pictures after a change build shaders and buffers.
  for (let i = 0; i < 3; i++) picture();
  let skip = 2;
  const start = await nextFrame(state);
  let time = start;
  while (time - start < ms || out.length < 5) {
    const before = now();
    for (let i = 0; i < count; i++) picture();
    const each = (now() - before) / count;
    if (skip > 0) skip -= 1;
    else out.push(each);
    count = Math.max(1, Math.min(MOST, Math.round(BATCH_MS / Math.max(each, 0.1))));
    time = await nextFrame(state);
  }
  return out;
}
