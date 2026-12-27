/**
 * @file Hurry, do not cut (GF2, docs/game-feel.md). A finger that comes while
 * something still moves does not make the picture jump to its end: what moves goes
 * on, quicker and quicker, and is there in under half a second. Then the finger's
 * move starts. `createHurry` is the clock, `createWaiting` keeps the fingers until
 * then. No DOM. In calm motion a game uses neither: there a finger cuts, as before.
 */

/** Seconds in which the rest of a movement goes by. */
export const HURRY_S = 0.45;

/**
 * The clock of a movement that can be hurried. Its pace climbs evenly, so that
 * what is left is gone after `seconds`.
 * @param {{ seconds?: number }} [options]
 */
export function createHurry({ seconds = HURRY_S } = {}) {
  let climb = 0;
  let time = 0;
  let on = false;
  return {
    get on() { return on; },
    /**
     * @param {number} left seconds of movement still to come at the usual pace
     * @returns {boolean} it goes quicker now; less than `seconds` is left as it is
     */
    start(left) {
      if (on || left <= seconds) return on;
      on = true;
      time = 0;
      climb = (2 * (left - seconds)) / (seconds * seconds);
      return true;
    },
    /** @param {number} dt seconds @returns {number} how far the movement's clock goes on in them */
    step(dt) {
      if (!on) return dt;
      const before = time;
      time += dt;
      return dt + (climb * (time * time - before * before)) / 2;
    },
    stop() {
      on = false;
    },
  };
}

/**
 * The fingers and buttons that came while something moved, in their order. A game
 * calls `down`, `move`, `up` and `cancel` from its own finger, and `next` once all
 * rests, for as long as nothing starts to move again.
 *
 * @param {Object} deps what a finger does in the game
 * @param {(x: number, y: number) => void} deps.down
 * @param {(x: number, y: number) => void} deps.move
 * @param {(x: number, y: number) => void} deps.up
 */
export function createWaiting({ down, move, up }) {
  /** @typedef {{ at?: [number, number], to?: [number, number], end?: [number, number], act?: () => void }} Kept */
  /** @type {Kept[]} */
  let list = [];
  /** The finger that is still down, while it waits. @type {Kept | null} */
  let finger = null;

  return {
    get size() { return list.length; },
    down(/** @type {number} */ x, /** @type {number} */ y) {
      finger = { at: [x, y] };
      list.push(finger);
    },
    /** @returns {boolean} the finger still waits: the game does nothing with it */
    move(/** @type {number} */ x, /** @type {number} */ y) {
      if (!finger) return false;
      finger.to = [x, y];
      return true;
    },
    /** @returns {boolean} as `move` */
    up(/** @type {number} */ x, /** @type {number} */ y) {
      if (!finger) return false;
      finger.end = [x, y];
      finger = null;
      return true;
    },
    /** A button or a key that waits its turn. @param {() => void} act */
    later(act) {
      list.push({ act });
    },
    /** The system took the finger away. */
    cancel() {
      if (!finger) return;
      list = list.filter((one) => one !== finger);
      finger = null;
    },
    /**
     * Does the oldest thing that waits. A finger that is still down is the game's
     * from here on.
     * @returns {boolean} there was one
     */
    next() {
      const one = list.shift();
      if (!one) return false;
      if (one === finger) finger = null;
      if (one.act) {
        one.act();
        return true;
      }
      down(...one.at);
      if (one.to) move(...one.to);
      if (one.end) up(...one.end);
      return true;
    },
    /** The level is left, or the picture was cut after all. */
    clear() {
      list = [];
      finger = null;
    },
  };
}
