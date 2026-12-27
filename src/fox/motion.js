/**
 * @file Pip's body as numbers: springs that chase what a gesture asks for, a real
 * jump, and the small life of somebody who waits. Pure numbers, no Three.js.
 *
 * Every channel is a weight on a spring. The head is slower than the eyes, the
 * tail slower than the hips, so one move runs through him from front to back,
 * and any pose can turn into any other halfway.
 */

import { FIDGETS, HOPS, POSES, STILL } from './gestures.js';
import { createLife } from './life.js';
import { createTouch } from './touch.js';
import { dice, PAW_REST, SPRINGS } from './springs.js';

/** The paws, which the floor stops. */
const PAWS = ['pawLy', 'pawRy'];
const NAMES = Object.keys(SPRINGS);
const TAIL = 4;
/** The longest step of a spring, in seconds: also on a slow device they stay calm. */
const STEP = 1 / 120;
/** Seconds that calm motion takes to fade from one still pose into the next. */
const FADE = 0.35;
/** Falling, in model units per second². Under water he floats down. */
const GRAVITY = { air: 7, water: 2.3 };

const { sin, min, max, abs, PI } = Math;
const clamp = (x, a, b) => min(b, max(a, x));
const mix = (a, b, k) => a + (b - a) * k;

/** `swim`: for a fox that swims under water (swim.js).
 *  @param {{ seed?: number, side?: number, swim?: import('./swim.js').Swim | null }} [options] */
export function createMotion({ seed = 7, side = 1, swim = null } = {}) {
  const random = dice(seed);
  /** Where everything is, how fast it goes, and where it wants to be. */
  /** @type {Record<string, any>} */
  const at = {};
  const speed = {};
  /** @type {Record<string, any>} */
  const want = {};
  /** What the bones read: `at` plus what is not a spring. */
  // `fly`: how far through a hop he is, 0 to 1; `leap`: how much of a leap it is, 0 for a little hop.
  // `foot`: where he has shifted his front paws to, left and right, sideways and forward.
  // `swim`: seconds into his round under water, or -1. `blink`: how far a blink has his lids down.
  const out = { blink: 0, swim: -1, hop: 0, fly: 0, leap: 0, foot: [0, 0, 0, 0], stretch: 1, breathe: 0, key: 0, tail: new Float64Array(TAIL), lift: new Float64Array(TAIL) };
  const tailSpeed = new Float64Array(TAIL);
  const liftSpeed = new Float64Array(TAIL);
  const alive = createLife(random, out, { side: tailSpeed, lift: liftSpeed });
  const { blink, state: life } = alive;
  const touch = createTouch();

  let pose = 'idle';
  let away = false;
  let time = 0;
  let clock = 0;
  let rise = 0; // upward speed
  let launch = 1; // and how fast that was when he left the ground
  let wet = 0;
  let calm = false;
  let fade = 0;
  let aim = null;
  let look = null; // { yaw, pitch }
  let talk = 0;
  let landed = 0;
  let queue = null; // [seconds until he pushes off, height]
  let wagging = 0;
  const now = { air: 0, wet: 0, side, aim: null, swims: swim !== null };
  const rest = (name) => SPRINGS[name][2] ?? 0;
  for (const name of NAMES) {
    at[name] = want[name] = rest(name);
    speed[name] = 0;
  }
  at.squash = want.squash = 1;

  /** Fill `want` for this moment. `wag` and `wagSpeed` are read from it as they are, without a spring. */
  function ask(t, still) {
    for (const name of NAMES) want[name] = rest(name);
    want.squash = 1;
    want.wag = 0.12;
    want.wagSpeed = 1.7;
    want.keySpeed = 1.4;
    now.air = still ? 0 : now.air;
    now.wet = wet;
    now.aim = aim;

    if (!still) {
      // Breathing never stops; under water he also sways along.
      want.hipsX += life.side * (pose === 'idle' ? 0.017 : 0) + wet * 0.012 * sin(clock * 0.9);
      want.hipsLean += -life.side * (pose === 'idle' ? 0.035 : 0) + wet * 0.03 * sin(clock * 0.9 + 0.6);
      want.chestLean += life.side * (pose === 'idle' ? 0.05 : 0) - wet * 0.03 * sin(clock * 0.9);
      want.headZ += wet * 0.05 * sin(clock * 0.9 - 0.8) + life.tilt;
      const { yaw, pitch, soon } = look ? { ...look, soon: look.since } : { yaw: life.yaw, pitch: life.pitch, soon: life.sinceGlance };
      if (pose === 'idle' || (look && (pose === 'jump' || pose === 'wave'))) {
        want.gazeX = clamp(yaw * 2.6, -1, 1);
        want.gazeY = clamp(-pitch * 2.6, -1, 1);
        // His ears are there first.
        want.earLy += clamp(yaw * 0.9, -0.5, 0.7);
        want.earRy += clamp(yaw * 0.9, -0.7, 0.5);
        if (soon > 0.09) {
          want.headY += yaw * 0.72;
          want.headX += pitch * 0.72;
        }
        if (soon > 0.2) {
          want.chestY += yaw * 0.24;
          want.gazeX *= 0.55; // the head has come round, so the eyes may go back
          want.gazeY *= 0.55;
        }
      }
      if (life.earFor < 0.7) {
        want[`ear${life.earSide}x`] += life.earTurn * 0.4;
        want[`ear${life.earSide}y`] += life.earTurn * (life.earSide === 'L' ? -2 : 2);
        want[`ear${life.earSide}z`] += life.earTurn * (life.earSide === 'L' ? 1 : -1);
      }
    }

    POSES[pose](want, t, now);
    if (life.fidget && !still) FIDGETS[life.fidget].move(want, life.fidgetFor);
    if (still) return;
    // First he turns to the child on his four paws, then he sits down.
    if (abs(at.aside) > 0.3) want.stand = 1;

    if (talk > 0) {
      const word = max(0, sin(clock * 17) * 0.6 + sin(clock * 11.3 + 1) * 0.5);
      want.mouth = max(want.mouth, 0.15 + word * 0.55);
      want.headX += 0.035 * sin(clock * 8.5) - 0.02;
      want.headZ += 0.03 * sin(clock * 5.1);
    }
    touch.answer(want);
    // What hangs loose lags behind the jump, and floats under water.
    const fling = clamp(rise, -2.4, 2.4);
    want.earLx += -0.2 * fling * (1 - 0.5 * wet);
    want.earRx += -0.2 * fling * (1 - 0.5 * wet);
    want.tailX += 0.24 * fling;
    want.scarfX += 0.3 * fling - speed.chestX * 0.12 - wet * (0.55 + 0.22 * sin(clock * 1.9));
    want.scarfZ += speed.headY * 0.05 - speed.hipsX * 0.8 + wet * 0.2 * sin(clock * 1.3);
    want.earLz += clamp(speed.headZ * 0.09 + speed.headY * 0.05, -0.4, 0.4);
    want.earRz += clamp(speed.headZ * 0.09 + speed.headY * 0.05, -0.4, 0.4);
    want.feet = max(0, out.hop - 0.035);
    want.feetTip = now.air * 0.75;
  }

  function spring(dt) {
    const slow = 1 - 0.3 * wet;
    for (const name of NAMES) {
      const [beat, damping] = SPRINGS[name];
      const w = beat * 2 * PI * (beat > 10 ? 1 : slow);
      // The damping counts at the end of the step, so a stiff spring cannot run wild.
      speed[name] = (speed[name] + (want[name] - at[name]) * w * w * dt) / (1 + 2 * damping * w * dt);
      at[name] += speed[name] * dt;
    }
    // The floor stops a paw that comes down fast.
    for (const paw of PAWS) {
      if (at[paw] > PAW_REST) continue;
      at[paw] = PAW_REST;
      speed[paw] = max(0, speed[paw]);
    }
    // Each piece of the tail follows the one before it: a wag runs to the tip.
    wagging += want.wagSpeed * (1 - 0.45 * wet) * dt;
    let lead = at.tailY + want.wag * (1 + 0.8 * wet) * sin(wagging) + at.hipsLean * 0.6 - speed.hipsX * 0.5;
    let up = at.tailX + wet * 0.1 * sin(clock * 1.5);
    for (let i = 0; i < TAIL; i++) {
      const w = (3.4 - i * 0.45) * 2 * PI * slow;
      tailSpeed[i] = (tailSpeed[i] + (lead - out.tail[i]) * w * w * dt) / (1 + 0.72 * w * dt);
      out.tail[i] += tailSpeed[i] * dt;
      liftSpeed[i] = (liftSpeed[i] + (up - out.lift[i]) * w * w * dt) / (1 + 0.72 * w * dt);
      out.lift[i] += liftSpeed[i] * dt;
      const floor = -2.5 * out.hop;
      if (out.lift[i] < floor) {
        out.lift[i] = floor;
        liftSpeed[i] = max(0, liftSpeed[i]);
      }
      lead = out.tail[i] * 1.12;
      up = out.lift[i];
    }
    out.key = (out.key + at.keySpeed * dt) % (2 * PI);
  }

  const gravity = () => mix(GRAVITY.air, GRAVITY.water, wet);
  function push(height) {
    rise = launch = Math.sqrt(2 * gravity() * height);
    out.leap = clamp((height - 0.06) / 0.1, 0, 1);
    out.fly = 0;
    speed.squash += 2.2;
  }

  function fly(dt) {
    if (rise === 0 && out.hop === 0) return;
    rise -= gravity() * dt;
    out.hop += rise * dt;
    out.fly = clamp((launch - rise) / (2 * launch), 0, 1);
    if (out.hop > 0) return;
    speed.squash += clamp(rise, -2.6, 0) * 0.9; // his weight comes down on him
    speed.headX += -rise * 0.8;
    out.hop = 0;
    rise = 0;
    landed++;
  }

  /** The hops of a cheer, each once: also when a frame takes long. */
  function hops(before, after) {
    if (queue) {
      queue[0] -= after - before;
      if (queue[0] <= 0) {
        push(queue[1]);
        queue = null;
      }
    }
    // A swimmer does not hop under water: he swims a round (`paddle`).
    if (pose !== 'jump' || (swim && wet > 0.5)) return;
    const { at: list, every } = wet > 0.5 ? HOPS.jumpWet : HOPS.jump;
    const first = Math.floor(before / every) * every;
    for (const start of [first, first + every]) {
      for (const [when, height] of list) {
        if (start + when > before && start + when <= after && out.hop === 0) push(height);
      }
    }
  }

  /** Cheering under water a swimmer swims a round, and sits a while before the next one. */
  function paddle() {
    if (!swim) return;
    const swam = out.swim >= 0 && pose === 'jump' && !calm;
    const t = calm ? swim.still : time % swim.every;
    out.swim = pose === 'jump' && wet > 0.5 && t < swim.long ? t : -1;
    if (swam && out.swim < 0) landed++;
  }

  function settle() {
    // Straight to the pose: every spring where it wants to be, and still.
    ask(STILL[pose], true);
    for (const name of NAMES) {
      at[name] = want[name];
      speed[name] = 0;
    }
    out.tail.fill(at.tailY);
    out.lift.fill(at.tailX);
    tailSpeed.fill(0);
    liftSpeed.fill(0);
    out.hop = rise = out.breathe = out.key = out.blink = 0;
    life.blinkFor = 9;
    touch.forget();
    out.stretch = 1;
    now.air = 0;
    fade = 0;
  }

  /** Calm: no hop and no sway. One soft fade into a pose, and then only his breath, his blinks and
   *  his face when he is tapped. */
  function fadeOn(dt) {
    ask(STILL[pose], true);
    const k = min(1, dt / max(1e-6, fade));
    fade = max(0, fade - dt);
    for (const name of NAMES) at[name] += (want[name] - at[name]) * k;
    for (let i = 0; i < TAIL; i++) {
      out.tail[i] += (want.tailY - out.tail[i]) * k;
      out.lift[i] += (want.tailX - out.lift[i]) * k;
    }
  }

  function stillLife(dt) {
    if (fade > 0) fadeOn(dt);
    else {
      ask(STILL[pose], true);
      touch.answer(want, true);
      for (const name of ['joy', 'smile']) at[name] += (want[name] - at[name]) * min(1, dt / 0.15);
    }
    touch.step(dt);
    alive.blinks(dt);
    out.blink = alive.lids();
    out.breathe = alive.breathe(dt, wet, at.doze) * (1 + at.breath);
  }

  return {
    at,
    speed,
    out,
    get pose() { return pose; },
    get calm() { return calm; },
    /** How often he has come down: for a sound or a puff of dust. */
    get landed() { return landed; },
    /**
     * Moving too fast for a slower picture: a leap, the start of a pose, a calm
     * fade. Waiting, looking round and a fidget look fine at half rate.
     */
    get busy() {
      if (calm) return fade > 0 || touch.felt;
      return out.hop > 0 || queue !== null || (pose !== 'idle' && time < (pose === 'jump' ? 4 : 1));
    },
    /** Which way he turns to cheer from now on: see `createPip`. */
    turnsTo(next) { now.side = next; },
    setPose(next) {
      if (!POSES[next] || next === pose) return;
      pose = next;
      time = 0;
      fade = calm ? FADE : 0;
      paddle();
      if (!calm) blink();
    },
    /** One hop on the spot, whatever he is doing. */
    hop(height = 0.16) {
      if (calm || out.hop > 0 || queue) return;
      queue = [0.09, height];
      speed.squash -= 2.4;
    },
    /** A finger on him, on his left (1) or right (-1): three answers in turn (touch.js). */
    poke(on = 1) {
      if (!touch.tap(on) || calm) return;
      speed.squash -= 2;
      speed.hipsY -= 0.4;
      speed.headX += 1.1;
      for (const ear of ['earL', 'earR']) speed[`${ear}x`] += 7;
      speed[on < 0 ? 'earRz' : 'earLz'] += 8 * Math.sign(on || 1);
      blink();
    },
    /** While the child holds a piece, he starts nothing by himself. */
    hush(on) { life.quiet = Boolean(on); },
    /** He is on a way (travel-moves.js) and not waiting: no fidget. @param {boolean} on */
    away(on) { away = on; },
    perk() {
      if (calm) return;
      for (const ear of ['earL', 'earR']) speed[`${ear}x`] += 9;
      speed.headX -= 0.9;
      life.earFor = 9;
    },
    say(seconds) { talk = calm ? 0 : seconds; },
    /** Look at a side, in radians from straight ahead; null lets him look round again. */
    look(yaw, pitch = 0) {
      if (yaw === null) {
        look = null;
        return;
      }
      const to = { yaw: clamp(yaw, -0.68, 0.68), pitch: clamp(pitch, -0.75, 0.4), since: 0 };
      const far = !look || abs(look.yaw - to.yaw) + abs(look.pitch - to.pitch) > 0.25;
      if (far && !calm) blink();
      if (!far) to.since = look.since;
      look = to;
    },
    /** What `point` points at: a direction [x, y, z] of length 1, or null. */
    aim(way) { aim = way; },
    /** 0 on land, 1 under water, and anything between. */
    setWet(next) { wet = next; paddle(); },
    setCalm(next) {
      calm = Boolean(next);
      life.fidget = null;
      talk = 0;
      queue = null;
      paddle();
      if (calm) settle();
    },
    step(dt) {
      if (dt <= 0) return;
      if (calm) {
        stillLife(dt);
        return;
      }
      clock += dt;
      talk = max(0, talk - dt);
      if (look) look.since += dt;
      touch.step(dt);
      alive.step(dt, { pose, looks: look !== null, up: rise !== 0, wet, away });
      out.blink = alive.lids();
      const pace = 1 - 0.22 * wet; // under water everything takes longer
      hops(time, time + dt * pace);
      time += dt * pace;
      paddle();
      now.air = clamp(out.hop / 0.07, 0, 1);
      ask(time, false);
      for (let left = dt; left > 1e-9; left -= STEP) {
        const part = min(STEP, left);
        fly(part);
        spring(part);
      }
      out.breathe = alive.breathe(dt, wet, at.doze) * (1 + at.breath);
      out.stretch = clamp(at.squash * (1 + clamp(abs(rise) - 0.5, 0, 2) * 0.045), 0.74, 1.24);
    },
  };
}
