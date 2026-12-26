/**
 * @file Pip takes turns with the effects that tell something. His line is held
 * for a moment, because it often comes first in the code, and starts when that
 * effect has ended. Nothing is scheduled before its turn, so that it can still
 * be dropped. A line that comes while the context sleeps is kept for a moment.
 */

import { PipVoiceGate, playPipPlan } from './pip-voice.js';

/** How long a line of Pip, or the answer to a tap, is worth keeping while the context wakes. */
export const WAIT_MS = 1000;
const PIP_HOLD_MS = 60;
/** And it waits no longer than this for an effect to end, unless a game says otherwise: longer than any of them. */
const MAX_TURN_WAIT_S = 2.5;

/**
 * @param {{
 *   win: any,
 *   now: () => number,
 *   context: () => any,
 *   output: () => any,
 *   quiet: () => boolean,
 *   telling: () => number,
 *   dip: (to: [number, number]) => void,
 *   wait?: number,
 * }} sound `context` and `output`: the AudioContext and where his voice goes;
 *   `quiet`: nothing of his may start now; `telling`: the audio clock at which
 *   the last effect that tells something ends; `dip`: the music steps back;
 *   `wait`: the longest (s) a line waits for that
 */
export function createPipTurns({ win, now, context, output, quiet, telling, dip, wait: longest = MAX_TURN_WAIT_S }) {
  const gate = new PipVoiceGate();
  /** A line that came while the context slept. */
  let waiting = null;
  /** Pip's line, waiting for its turn. */
  /** @type {{ text: string, mood: string, latest: number, timer?: any } | null} */
  let held = null;

  /** Pip's line, `after` seconds from now. */
  function say(text, mood, after = 0) {
    const at = context().currentTime + after;
    const plan = gate.request(text, mood, at);
    if (!plan) return;
    playPipPlan(context(), output(), plan, at + 0.02);
    dip([0.75, after + plan.duration]);
  }

  /** Drop a line that has not started yet. */
  function hush() {
    if (held) win.clearTimeout(held.timer);
    held = null;
    waiting = null;
  }

  function takeTurn() {
    const { text, mood, latest } = held;
    const ctx = context();
    const wait = ctx ? Math.min(telling(), latest) - ctx.currentTime : 0;
    if (ctx?.state === 'running' && wait > 0.02) {
      held.timer = win.setTimeout(takeTurn, wait * 1000);
      return;
    }
    held = null;
    if (!ctx || quiet()) return;
    if (ctx.state === 'running') say(text, mood);
    else waiting = { text, mood, until: now() + WAIT_MS };
  }

  return {
    say,
    hush,
    /** A line to say when it is its turn; the last one wins. The context is there. */
    ask(text, mood) {
      const ctx = context();
      if (ctx.state !== 'running') {
        hush();
        waiting = { text, mood, until: now() + WAIT_MS };
        return;
      }
      hush();
      held = { text, mood, latest: ctx.currentTime + PIP_HOLD_MS / 1000 + longest };
      held.timer = win.setTimeout(takeTurn, PIP_HOLD_MS);
    },
    /** The line that came while the context slept, once. */
    takeWaiting() {
      const line = waiting;
      waiting = null;
      return line;
    },
  };
}
