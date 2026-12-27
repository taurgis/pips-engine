/**
 * @file Every touch answers (GF3, docs/game-feel.md): a ring under the finger in
 * the same frame, and a soft tick. A game asks for the ring only where a touch has
 * no answer of its own, and for the tick where it has no sound of its own. The
 * ring is white with an ink line, so that it stands out without colour; in calm
 * motion it only fades. Three elements take turns (`touch.css`). The sound is the
 * game's own.
 */

/** Never more than about ten ticks a second. */
export const TICK_GAP_MS = 100;
const RINGS = 3;

/**
 * @param {Object} [options]
 * @param {HTMLElement} [options.parent] where the rings lie; the body of the page
 * @param {() => void} [options.sound] one very soft tick
 * @param {() => boolean} [options.calm]
 * @param {() => number} [options.now] ms
 */
export function createTouchMarks({
  parent = document.body, sound = () => {}, calm = () => false, now = () => performance.now(),
} = {}) {
  const rings = Array.from({ length: RINGS }, () => {
    const ring = parent.ownerDocument.createElement('div');
    ring.className = 'pip-ring';
    ring.setAttribute('aria-hidden', 'true');
    parent.appendChild(ring);
    return ring;
  });
  let count = 0;
  let ticked = -Infinity;

  return {
    /** @param {number} x @param {number} y in the window, as a pointer event says it */
    ring(x, y) {
      const ring = rings[count % RINGS];
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      // Two names for one animation: a change of name starts it again.
      ring.className = `pip-ring ${Math.floor(count / RINGS) % 2 ? 'is-b' : 'is-a'}${calm() ? ' is-calm' : ''}`;
      count += 1;
    },
    tick() {
      const time = now();
      if (time - ticked < TICK_GAP_MS) return;
      ticked = time;
      sound();
    },
    dispose() {
      for (const ring of rings) ring.remove();
    },
  };
}
