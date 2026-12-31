/**
 * @file The frame loop. It stops while the page is hidden, stops drawing the
 * board while something covers it, and draws it only as often as what moves on it
 * needs (`look/pace.js`). A board that keeps faulting is left alone, until the page
 * was hidden or something lay over it.
 */

import { createPace } from '../look/pace.js';

/** So many pictures in a row may fault. Each fault goes where all faults go. */
const MOST_FAULTS = 3;

/**
 * @param {Object} hooks
 * @param {(dt: number, lively: boolean) => void} hooks.board draw the board; `dt`
 *   is the time since it was last drawn
 * @param {() => { lively?: boolean, calm?: boolean }} [hooks.motion] what moves
 *   on the board; without it every frame is drawn
 * @param {() => number} [hooks.beat] ms between two moving pictures, as the engine
 *   says (`engine.beat`); 0: every frame
 * @param {(now: number, lively: boolean) => void} [hooks.drawn] after a picture of
 *   the board, for a game that judges for itself whether the device keeps up
 * @param {() => void} [hooks.paused] pictures stop coming: the time until the
 *   next says nothing about the device
 * @param {(dt: number) => void} hooks.always on every frame of the screen
 * @param {() => void} hooks.onHidden
 * @param {() => void} hooks.onVisible
 */
export function createLoop({
  board, motion = () => ({ lively: true }), beat = () => 0, drawn = () => {}, paused = () => {}, always, onHidden, onVisible,
}) {
  const covers = new Set();
  const pace = createPace();
  let frame = 0;
  let last = 0;
  let held = false;
  /** Pictures of the board in a row that were not finished. */
  let faults = 0;

  function tick(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    frame = window.requestAnimationFrame(tick);
    if (!covers.size) draw(now);
    always(dt);
  }

  function draw(now) {
    if (faults >= MOST_FAULTS) return;
    const { lively = false, calm } = motion();
    const since = pace.frame(now, { lively, calm, beat: beat() });
    if (since === null) return;
    faults += 1;
    board(since, lively);
    faults = 0;
    drawn(now, lively);
  }

  function run() {
    if (frame || held || document.hidden) return;
    faults = 0;
    last = window.performance.now();
    pace.reset(last);
    frame = window.requestAnimationFrame(tick);
  }

  function halt() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    paused();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      halt();
      onHidden();
    } else if (!held) {
      onVisible();
      run();
    }
  });

  return {
    start: run,
    /** Everything stands still, as when the page is hidden, until it is let go. @param {boolean} next */
    hold(next) {
      if (next === held) return;
      held = next;
      if (held) {
        halt();
        onHidden();
      } else if (!document.hidden) {
        onVisible();
        run();
      }
    },
    /** @param {string} name @param {boolean} covered */
    cover(name, covered) {
      if (covered) covers.add(name);
      else if (covers.delete(name) && !covers.size) {
        faults = 0;
        pace.reset(window.performance.now());
        paused();
      }
    },
  };
}
