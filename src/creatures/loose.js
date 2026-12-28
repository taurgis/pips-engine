/**
 * @file What hangs loose on an animal follows on a spring (docs/animals.md,
 * AN3): ears, tail, head and belly lag when it starts, swing past when it stops
 * and come to rest within a moment. A damped spring has a closed formula, so a
 * step of any length is right and a leap is the same at 30 and 60 pictures.
 *
 * A game asks for it pose by pose: `pose.loose` is the share of the most that a
 * part may swing there, less where there is less room, and nothing without it.
 * It lays over the numbers of a pose; the balls that measure an animal take in
 * the most each part may swing (`loosened`). No DOM and no Three.js here.
 */

/**
 * A number of a pose that hangs loose. `beat`: swings a second. `damp`: how soon
 * it rests, 1 without a swing. `up`, `on`, `round`: how much a change of the
 * speed upwards, forwards and of the turning pushes it. `lag`: how much it drags
 * behind when the pose itself moves it. `most`: how far it may be above the
 * number of the pose, `under` how far below it: ears flop back a long way and
 * barely stand up further, and nobody is stretched much taller than it was.
 * @typedef {{ beat: number, damp: number, up: number, on: number, round: number, lag: number, most: number, under: number }} Spring
 */

const spring = (beat, damp, up, on, round, lag, most, under = most) => ({
  beat, damp, up, on, round, lag, most, under,
});

/** How far a spring stands from its pose, held within what it may. */
const held = (/** @type {Spring} */ { most, under }, /** @type {number} */ off, share = 1) => Math.max(-under * share, Math.min(most * share, off));

/** @type {Readonly<Record<string, Spring>>} */
export const LOOSE = Object.freeze({
  earBack: spring(3, 0.34, 3.6, 1.6, 0, 0.5, 0.45, 0.04),
  earL: spring(2.8, 0.34, 1.3, 0.4, 0.5, 0.4, 0.04),
  earR: spring(3.1, 0.34, 1.3, 0.4, -0.5, 0.4, 0.04),
  tailPitch: spring(2.6, 0.4, -3.2, 0, 0, 0.45, 0.4),
  tailYaw: spring(2.4, 0.4, 0, 0, -0.9, 0.45, 0.4),
  headPitch: spring(3.6, 0.55, 0.45, 0.12, 0, 0.15, 0.05),
  squash: spring(4.2, 0.36, 0.5, 0, 0, 0, 0.012, 0.008),
});

/** A speed that nothing that walks or leaps has: it was put somewhere else. */
const PUT = 9;

/**
 * Where the animal is, for its speed. `y` up; `x`, `z` on the floor; `turn` about y.
 * @typedef {{ x: number, y: number, z: number, turn: number }} At
 */

/** The springs of one animal. */
export function createLoose() {
  const names = Object.keys(LOOSE);
  /** How far each is from its pose, and how fast that changes. */
  const off = new Float64Array(names.length);
  const speed = new Float64Array(names.length);
  /** The pose's own number before, and how fast it moved. */
  const was = new Float64Array(names.length);
  const moving = new Float64Array(names.length);
  /** @type {At|null} */
  let before = null;
  let went = { up: 0, on: 0, round: 0 };

  function rest() {
    off.fill(0);
    speed.fill(0);
    moving.fill(0);
    before = null;
    went = { up: 0, on: 0, round: 0 };
  }

  return {
    rest,
    /**
     * On by `dt` seconds: the animal is now `at`, holding itself as `s`.
     * @param {Record<string, number>} s @param {At} at @param {number} dt
     */
    step(s, at, dt) {
      if (!(dt > 0)) return;
      const now = { up: 0, on: 0, round: 0 };
      if (before) {
        now.up = (at.y - before.y) / dt;
        now.on = ((at.x - before.x) * Math.sin(at.turn) + (at.z - before.z) * Math.cos(at.turn)) / dt;
        const turned = at.turn - before.turn;
        now.round = Math.atan2(Math.sin(turned), Math.cos(turned)) / dt;
      }
      const put = !before || Math.abs(now.up) > PUT || Math.abs(now.on) > PUT;
      names.forEach((name, i) => {
        const { beat, damp, up, on, round, lag } = LOOSE[name];
        const value = s[name] ?? 0;
        const moved = put ? 0 : (value - was[i]) / dt;
        // Each change of speed gives it a push, at the start of the step over which it was seen.
        if (!put) speed[i] += up * (now.up - went.up) + on * (now.on - went.on) + round * (now.round - went.round) - lag * (moved - moving[i]);
        was[i] = value;
        moving[i] = moved;
        const w = beat * 2 * Math.PI;
        const own = w * Math.sqrt(1 - damp * damp);
        const decay = Math.exp(-damp * w * dt);
        const c = Math.cos(own * dt);
        const q = Math.sin(own * dt);
        // What it may show is held in `lay`, not here: held here, it would depend on the pace of pictures.
        const x = off[i];
        const v = speed[i];
        off[i] = decay * (x * c + ((v + damp * w * x) / own) * q);
        speed[i] = decay * (v * c - ((damp * w * v + w * w * x) / own) * q);
      });
      before = { x: at.x, y: at.y, z: at.z, turn: at.turn };
      went = put ? { up: 0, on: 0, round: 0 } : now;
    },
    /**
     * The numbers with the springs over them, in `into`, by `share` of the most.
     * @param {Record<string, number>} s @param {Record<string, number>} into @param {number} share
     */
    lay(s, into, share) {
      Object.assign(into, s);
      names.forEach((name, i) => {
        if (into[name] === undefined) return;
        into[name] += held(LOOSE[name], off[i] * share, share);
      });
      return into;
    },
  };
}

/** The ways the loose parts swing together, as shares of the most of each. */
const SWUNG = [
  { earBack: 1, earL: 1, earR: 1 },
  { earBack: -1, earL: -1, earR: -1 },
  { tailPitch: 1, tailYaw: 1, squash: 1 },
  { tailPitch: -1, tailYaw: -1, squash: -1 },
  { tailYaw: 1, tailPitch: -1, headPitch: 1 },
  { tailYaw: -1, tailPitch: 1, headPitch: -1 },
];

/**
 * The numbers with its loose parts as far out as they may be, several ways: what
 * the balls that measure an animal cover, so that none swings into anybody.
 * @param {Record<string, number>} s @param {number} share of the most
 */
export function loosened(s, share) {
  return SWUNG.map((ways) => {
    const out = { ...s };
    for (const [name, way] of Object.entries(ways)) {
      if (out[name] !== undefined) out[name] += way * share * (way > 0 ? LOOSE[name].most : LOOSE[name].under);
    }
    return out;
  });
}
