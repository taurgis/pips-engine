/**
 * @file One double tap, one move. VoiceOver and Switch Control may send a click
 * to the button, a touch at that spot that lands on the canvas under it, or both.
 * Whichever comes first counts; the other one, within a moment and at the same
 * place, does not.
 */

/** Milliseconds within which a click and a touch are one and the same. */
const TWICE_MS = 600;

/** @param {{ doc: Document, surface: Element, now: () => number }} options */
export function createTwice({ doc, surface, now }) {
  /** The last touch that the board took, and the last press of a button. */
  let touched = { x: 0, y: 0, at: -Infinity };
  let pressed = { x: 0, y: 0, half: 0, at: -Infinity };
  /** A touch that is being kept from the board. @type {number|null} */
  let held = null;

  const inside = (/** @type {{ x: number, y: number }} */ at, /** @type {{ x: number, y: number }} */ middle, /** @type {number} */ half) => (
    Math.abs(at.x - middle.x) <= half && Math.abs(at.y - middle.y) <= half);

  /** On the way down to the canvas, so that it can still be kept away from it. */
  const down = (/** @type {PointerEvent} */ event) => {
    if (event.target !== surface || now() - pressed.at >= TWICE_MS) return;
    if (!inside({ x: event.clientX, y: event.clientY }, pressed, pressed.half)) return;
    held = event.pointerId;
    // One press stands against one touch.
    pressed.at = -Infinity;
    event.stopPropagation();
    event.preventDefault();
  };
  const end = (/** @type {PointerEvent} */ event) => {
    if (event.pointerId === held) {
      if (event.type !== 'pointermove') held = null;
      event.stopPropagation();
    } else if (event.type === 'pointerup' && event.target === surface) {
      touched = { x: event.clientX, y: event.clientY, at: now() };
    }
  };
  const types = ['pointermove', 'pointerup', 'pointercancel'];
  doc.addEventListener('pointerdown', down, true);
  for (const type of types) doc.addEventListener(type, end, true);

  return {
    /**
     * A button was pressed. True when the board already took this as a touch.
     * @param {{ x: number, y: number }} middle @param {number} size
     */
    pressed(middle, size) {
      const at = now();
      if (at - touched.at < TWICE_MS && inside(touched, middle, size / 2)) {
        // One touch stands against one click.
        touched.at = -Infinity;
        return true;
      }
      pressed = { x: middle.x, y: middle.y, half: size / 2, at };
      return false;
    },
    dispose() {
      doc.removeEventListener('pointerdown', down, true);
      for (const type of types) doc.removeEventListener(type, end, true);
    },
  };
}
