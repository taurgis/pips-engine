/**
 * @file Getting ready ahead, so that the first picture of a level has nothing left to
 * make: a queue of small steps behind the start screen, and the draw of one part into
 * a single pixel. Shadows, buffers and much of a program are only made at a draw, and
 * a draw of nothing makes nothing ready, so what is hidden or empty is shown for that
 * one draw: a figure that the level still has to bring, a line that nobody has drawn.
 */

/** @param {any} renderer @param {any} scene @param {any} camera @param {any} part in the scene */
export function warmDraw(renderer, scene, camera, part) {
  /** @type {(() => void)[]} */
  const undo = [];
  const change = (/** @type {any} */ object, /** @type {string} */ key, /** @type {unknown} */ value) => {
    const before = object[key];
    undo.push(() => { object[key] = before; });
    object[key] = value;
  };
  const under = new Set();
  part.traverse((/** @type {any} */ child) => under.add(child));
  scene.traverse((/** @type {any} */ child) => {
    if (child.isMesh && !under.has(child)) change(child, 'visible', false);
  });
  for (let up = part.parent; up && up !== scene; up = up.parent) change(up, 'visible', true);
  for (const child of under) {
    change(child, 'visible', true);
    change(child, 'frustumCulled', false);
    if (child.count === 0) change(child, 'count', 1);
    if (child.geometry?.drawRange.count === 0) change(child.geometry.drawRange, 'count', 3);
  }
  try {
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 1, 1);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  } finally {
    // Also after a fault, or the board would stay hidden and be drawn into one pixel.
    renderer.setScissorTest(false);
    // Backwards: a mesh that holds the part was hidden first and then shown.
    for (const step of undo.reverse()) step();
  }
}

/** Time for the page between two steps, after it has had a frame. */
const GAP_MS = 40;

/**
 * Runs the steps of `plan` one by one, with time for the page between them. `stop`
 * ends it at the next step, for good as far as `start` goes: a timer that calls
 * `start` after the child has tapped Play sets nothing off. `resume` goes on where
 * it stopped, and `first` puts steps before those that are left.
 *
 * @param {() => Iterable<() => unknown>} plan the steps, asked for when it starts.
 *   A step that returns a promise is waited for.
 * @param {{ gap?: number, budget?: number }} [options] ms of rest between steps, and
 *   the ms of work a rest may follow (0: a rest before every step)
 */
export function createWarmUp(plan, { gap = GAP_MS, budget = 0 } = {}) {
  let stopped = false;
  /** @type {Promise<void>|null} */
  let running = null;
  /** @type {Iterator<() => unknown>|null} */
  let steps = null;
  /** @type {(() => unknown)[]} */
  const ahead = [];

  /** A hidden page gives no frames, so nothing is prepared until it is seen. */
  const breathe = () => new Promise((resolve) => {
    window.requestAnimationFrame(() => window.setTimeout(resolve, gap));
  });

  function next() {
    const step = ahead.shift();
    if (step) return step;
    steps ??= plan()[Symbol.iterator]();
    const { done, value } = steps.next();
    // Done: a later start asks for the plan anew.
    if (done) steps = null;
    return done ? null : value;
  }

  async function run() {
    let spent = Infinity;
    for (let step = next(); step; step = next()) {
      if (spent >= budget) {
        await breathe();
        spent = 0;
      }
      if (stopped) {
        ahead.unshift(step);
        return;
      }
      const from = window.performance?.now() ?? 0;
      await step();
      spent += (window.performance?.now() ?? 0) - from;
    }
  }

  function start() {
    if (stopped) return Promise.resolve();
    // Only a head start: whatever fails here is done again, and reported, as the level opens.
    running ??= run()
      .catch((error) => console.warn('The level was not prepared ahead', error))
      .finally(() => { running = null; });
    return running;
  }

  return {
    /** @returns {Promise<void>} when the last step is done, or at the step after `stop` */
    start,
    /** After `stop`: the steps that are left. @returns {Promise<void>} */
    resume() {
      stopped = false;
      return start();
    },
    /** @param {Iterable<() => unknown>} more steps to run before the rest */
    first(more) {
      ahead.unshift(...more);
    },
    stop() {
      stopped = true;
    },
  };
}
