/**
 * @file A finger on Pip: he looks to where it is for a moment, then answers. Three answers in
 * turn, and one at a time, so that many taps make no pile of them. Pure numbers, no Three.js.
 */

/** Seconds a touch is felt: until then another tap changes nothing. */
export const FELT_S = 1.3;
/** Seconds he looks before he answers. */
const LOOKS_S = 0.14;

/** What he does with each answer, laid over what he does anyway. `s` is the side: 1 his left.
 *  @type {((want: Record<string, number>, s: number) => void)[]} */
const ANSWERS = [
  // His head against the finger, eyes glad.
  (want, s) => {
    want.joy = 1;
    want.headZ += -0.2 * s;
    want.headX += -0.1;
    want.chestLean += 0.12 * s;
    want.earLz += -0.1 * s;
    want.earRz += -0.1 * s;
  },
  // What was that? Ears up, eyes wide, head to one side.
  (want, s) => {
    want.wide = 1;
    want.brow = 1;
    want.headZ += 0.26 * s;
    want.headY += 0.2 * s;
    want.gazeX = 0.7 * s;
    want.earLx += 0.2;
    want.earRx += 0.2;
    want.mouth = Math.max(want.mouth, 0.3);
  },
  // Glad: a laugh, and his tail goes.
  (want) => {
    want.joy = 1;
    want.headX += -0.14;
    want.chestX += -0.08;
    want.mouth = Math.max(want.mouth, 0.7);
  },
];

export function createTouch() {
  let since = Infinity;
  let side = 1;
  let turn = -1;
  return {
    get felt() { return since < FELT_S; },
    /** A tap on his left (1) or right (-1); false if he is still busy with the last one.
     *  @returns {boolean} */
    tap(on = 1) {
      if (since < FELT_S) return false;
      since = 0;
      side = on < 0 ? -1 : 1;
      turn = (turn + 1) % ANSWERS.length;
      return true;
    },
    /** @param {number} dt */
    step(dt) { since += dt; },
    forget() { since = Infinity; },
    /** Lay the answer over `want`. In `calm` only his face answers. @param {Record<string, number>} want */
    answer(want, calm = false) {
      if (since >= FELT_S) return;
      if (calm) {
        if (since < 1) {
          want.joy = 1;
          want.smile = 1;
        }
        return;
      }
      if (since < LOOKS_S) {
        want.gazeX = side;
        want.headY += 0.12 * side;
        return;
      }
      if (since > 1.05) return;
      ANSWERS[turn](want, side);
      want.smile = 1;
      want.wag = 0.45;
      want.wagSpeed = 9;
    },
  };
}
