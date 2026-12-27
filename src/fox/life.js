/**
 * @file The small life of somebody who waits: eyes that wander, weight that shifts, an ear that
 * hears something, the tip of his tail, and now and then a fidget (gestures.js); his breath and
 * his blinks. One thing at a time, never on the beat, from chance that is the same each time.
 * Pure numbers, no Three.js.
 */

import { FIDGETS } from './gestures.js';

/** A blink: seconds to shut, held shut, and to open again. Shut is quicker than open, 8 pictures
 *  at 30 a second, and all the way shut: that is the blink people like to see. */
const BLINK = [0.067, 0.035, 0.17];

const { abs, max, min, sin } = Math;

/**
 * @param {() => number} random springs.js `dice`
 * @param {{ foot: number[] }} out of motion.js
 * @param {{ side: Float64Array, lift: Float64Array }} tail the speeds of its pieces
 */
export function createLife(random, out, tail) {
  const between = (/** @type {number} */ a, /** @type {number} */ b) => a + random() * (b - a);
  const state = {
    side: 1, shift: 2, yaw: 0, pitch: 0, glance: 1.5, sinceGlance: 9, tilt: 0,
    blink: 2, blinkFor: 9, ear: 3, earSide: 'L', earFor: 9, earTurn: 0, flick: 1.5,
    fidget: /** @type {string|null} */ (null), fidgetFor: 0, next: 7, last: '',
    /** While the child holds a piece he starts nothing by himself. */
    quiet: false,
    breath: 0,
  };

  const blink = () => {
    if (state.blinkFor > BLINK[0] + BLINK[1] + BLINK[2]) state.blinkFor = 0;
  };
  /** Blinks by themselves, at no even beat. @param {number} dt */
  function blinks(dt) {
    state.blinkFor += dt;
    if ((state.blink -= dt) < 0) {
      blink();
      state.blink = random() < 0.18 ? 0.45 : between(1.8, 5);
    }
  }

  /** Now and then only the tip of his tail flicks. */
  function flick() {
    tail.side[2] += between(5, 8) * state.side;
    tail.side[3] += between(9, 14) * state.side;
    tail.lift[3] += 6;
  }

  return {
    state,
    blink,
    blinks,
    /** How far a blink has his lids down now, 0 to 1. */
    lids() {
      const [down, held, up] = BLINK;
      const t = state.blinkFor;
      return t < down ? t / down : max(0, min(1, 1 - (t - down - held) / up));
    },
    /** His breath, -1 to 1: in and out, slower the sleepier he is.
     *  @param {number} dt @param {number} wet @param {number} sleepy 0 to 1 */
    breathe(dt, wet, sleepy) {
      state.breath += dt * (2.1 - 0.5 * wet - 0.8 * min(1, max(0, sleepy)));
      return 0.5 * sin(state.breath) + 0.5 * sin(state.breath - 0.7);
    },
    /** @param {number} dt @param {{ pose: string, looks: boolean, up: boolean, wet: number, away: boolean }} now
     *  `looks`: somebody else says where he looks; `up`: he is off the floor; `away`: he is on his way
     *  and not waiting */
    step(dt, { pose, looks, up, wet, away }) {
      blinks(dt);
      state.sinceGlance += dt;
      state.earFor += dt;
      if (state.quiet) {
        state.fidget = null;
        state.next = max(state.next, 3);
        state.yaw = state.pitch = state.tilt = 0;
        return;
      }
      if ((state.flick -= dt) < 0) {
        state.flick = between(2.5, 5.5);
        if (pose === 'idle' && !state.fidget) flick();
      }
      if ((state.ear -= dt) < 0) {
        state.ear = between(2.2, 6);
        state.earSide = random() < 0.5 ? 'L' : 'R';
        state.earFor = 0;
        state.earTurn = between(-0.4, 0.25);
      }
      // A fidget that runs while he climbs or sleeps would show all at once when he is back.
      if (pose !== 'idle' || away) {
        state.fidget = null;
        state.next = max(state.next, 3);
        state.yaw = state.pitch = state.tilt = 0;
        return;
      }
      if ((state.shift -= dt) < 0) {
        state.side = -state.side;
        // The paw he takes his weight off stands a little elsewhere after it.
        const foot = state.side > 0 ? 2 : 0;
        out.foot[foot] = between(-0.012, 0.012);
        out.foot[foot + 1] = between(-0.03, 0.022);
        state.shift = between(3, 7);
      }
      if ((state.glance -= dt) < 0) {
        const away = random();
        const was = state.yaw;
        // Mostly at the child, now and then at something beside or above him.
        state.yaw = away < 0.45 ? 0 : between(0.25, 0.6) * (random() < 0.5 ? -1 : 1);
        state.pitch = away < 0.45 ? 0 : between(-0.35, 0.18);
        state.tilt = between(-0.07, 0.07);
        state.glance = between(1.2, away < 0.45 ? 4.2 : 2.4);
        state.sinceGlance = 0;
        if (abs(was - state.yaw) > 0.4) blink();
      }
      if (state.fidget) {
        state.fidgetFor += dt;
        if (state.fidgetFor > FIDGETS[state.fidget].long) {
          state.fidget = null;
          state.next = between(6, 13);
        }
      } else if ((state.next -= dt) < 0 && !looks && !up) {
        const names = Object.keys(FIDGETS).filter((name) => name !== state.last && (wet < 0.5 || !FIDGETS[name].dry));
        state.fidget = state.last = names[Math.floor(random() * names.length)];
        state.fidgetFor = 0;
      }
    },
  };
}
