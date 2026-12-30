/**
 * @file Pip on his way (travel.js), and in his moods. Each frame the pose gives a sheet, one pose
 * turns into the next, and his mood (mood.js) is laid over it. In the open and on his own his mood
 * has his whole body: he leaps for joy, bows and lies down there. With `sits` he points there as a
 * fox that has spotted something (poses.js `spotting`); else only with a paw (gestures.js).
 *
 * Whatever a mood does, he stays within his room: nose and paws near his middle,
 * and under a roof nothing higher than it.
 */

import { Vector3 } from 'three';
import { ease } from './ease.js';
import { mood, resting } from './mood.js';
import { grounded, spotting } from './poses.js';
import { clamp, mix, PAWS } from './sheet.js';
import { createSteps } from './steps.js';
import { SIZE } from './shape.js';
import { duck, pawsApart, TRAVEL_SIZE, travelSheet } from './travel.js';

/** Where he is and what he does there. `how`, `k`: the pose and how far through it; `x`, `y`, `z`: where;
 *  `turn` and `tilt`: which way he faces and leans; `far`: the ground covered; `low`: how far a roof is over him.
 *  @typedef {{ how: import('./travel.js').How|(string & {}), k?: number, x: number, y: number, z: number, turn: number,
 *              tilt?: readonly number[], far?: number, low?: number }} Pose */
/** @typedef {import('./sheet.js').Sheet} Sheet */

/** Seconds in which one pose turns into another, and in which a paw is picked up. */
const BLEND = 0.37;
const QUICK = 0.06;
/**
 * A jump in where a paw is asked between two frames: the walk started somewhere else. A push played
 * fast moves a paw further in one picture, so the ground covered in it is allowed for.
 */
const JUMP = 0.07;
const STRIDE_MOST = 0.25;
/** Turning, and for a moment after, his paws are off the floor: a quick little hop round, so that they never twist. */
const SPIN_LIFT = 0.03;
const SPIN_REST = 0.12;
/** The lowest the middle of a paw may be. */
const PAW_FLOOR = 0.024;
/** Where he points unless told otherwise: up to what lies behind him, a little to his left. */
const BEHIND = Object.freeze([0.71, 0.61, -0.35]);
const { abs, atan2, cos, hypot, max, min, sin, sqrt } = Math;
/** Where he is on his own: his mood has his whole body, as far as there is no roof over him. */
const HIS = new Set(['stand', 'cheer']);
const scale = new Vector3();

/** His body where he is on his own: as his mood has it, or `aim`ed at what he has spotted.
 *  @param {any} motion @param {readonly number[]|null} aim */
function byHimself(motion, aim) {
  return grounded(aim ? spotting(aim) : resting(motion));
}

/** What a game has him do besides, by the name it calls with `act`: each gives a sheet for how far through it he is
 *  (0 to 1). `more` is what the game gave `act` along with it.
 *  @typedef {Readonly<Record<string, (k: number, more: import('./travel.js').PipMore & Record<string, any>) => Sheet>>} Own */

/**
 * @param {ReturnType<typeof import('./figure.js').createFigure>} figure
 * @param {any} motion of motion.js
 * @param {import('three').Object3D} group what is placed and turned: the figure is inside it
 * @param {{ sits?: boolean, extras?: import('./shape.js').Extras, own?: Own }} [options]
 */
function createTravelMoves(figure, motion, group, { sits = false, extras, own: others = {} } = {}) {
  /** The sheet of what he does on his way, the game's own first. */
  const sheetOf = (/** @type {string} */ name, /** @type {number} */ k, /** @type {any} */ more) => (
    others[name] ? grounded(others[name](clamp(k), more)) : travelSheet(/** @type {any} */ (name), k, more));
  /** The pose he is in, or null: only his moods. */
  let pose = null;
  let calm = false;
  /** What is asked of him, what was asked a frame ago, and what is left of the pose before. */
  let shown = travelSheet('stand');
  let asked = shown;
  /** @type {Sheet|null} */
  let rest = null;
  /** What was drawn last. @type {Sheet|null} */
  let drawn = null;
  let since = 0;
  let how = /** @type {string} */ ('stand');
  /** The ground covered and the way he faced a frame ago, and how much of the hop round is on. */
  let farWas = 0;
  let turnWas = 0;
  let spin = 0;
  /** How high each paw is lifted over the floor on its way to where a new pose wants it. */
  const hop = [0, 0, 0, 0];
  /** How much of a roof is over him. */
  let low = 0;
  /** How much he is off the ground in a hop of his mood: never all at once. */
  let air = 0;
  const steps = createSteps();
  /** How high his mood had him a frame ago, and how far he is coming down. */
  let high = 0;
  let down = 0;
  /** Not posed yet: the first pose is simply there. */
  let fresh = true;
  /** Where the thing is that he points at, from his eyes, and whether his body shows it. */
  let aimed = BEHIND;
  let points = false;

  /** His paws on the way from one pose to the next, `b` of it done.
   *  @param {Sheet} next @param {Sheet} left what is left of the pose before @param {number} b */
  function paws(next, left, b) {
    // A paw that the new pose has higher is up at once: swinging forward along the floor, it would
    // be dragged. And none goes into the floor on the way.
    for (const end of PAWS) {
      const y = `${end}y`;
      // Only steps: on a ladder a paw goes further up, and takes its time.
      if (left[y] < 0 && how !== 'climb') shown[y] = next[y] + left[y] * (1 - min(1, since / QUICK));
      shown[y] = max(shown[y], min(next[y], PAW_FLOOR));
    }
    // A paw that has to move elsewhere is picked up at once, not dragged.
    PAWS.forEach((end, i) => {
      // Up quickly, down as the paw arrives.
      const up = sin(Math.PI * (b < 0.5 && how !== 'climb' ? min(0.5, sqrt(b)) : b));
      const off = hypot(left[`${end}x`], left[`${end}z`]);
      if (off > 0.008) hop[i] = max(hop[i], min(0.045, 0.014 + off * 0.5) * up);
    });
  }

  /** The sheet of this moment, with the last one fading out of it. */
  function sheet(dt) {
    // `far` is ground in the world: in a board that draws him larger, a step covers more of it.
    const stretch = TRAVEL_SIZE / group.getWorldScale(scale).x;
    const far = (pose?.far ?? 0) * stretch;
    const name = pose?.how ?? 'stand';
    const his = HIS.has(name);
    const spots = sits && his && low < 1 && motion.pose === 'point';
    const own = () => byHimself(motion, spots ? aimed : null);
    let next = !his || low > 0 ? sheetOf(name, pose?.k ?? 0, {
      ...pose, far, y: pose ? (pose.y * TRAVEL_SIZE) / stretch : 0, low: pose?.low ?? 0, turn: pose?.turn ?? 0, calm,
    }) : shown;
    if (his && low < 1) next = low > 0 ? mix(own(), next, low) : own();
    const covered = abs(far - farWas);
    farWas = far;
    const most = JUMP + (covered < STRIDE_MOST ? covered * 2 : 0);
    if (name !== how || spots !== points || (!his && pawsApart(next, asked) > most)) {
      rest = {};
      // From where his mood really had his paws.
      const was = HIS.has(how) && drawn ? drawn : shown;
      for (const key in next) rest[key] = (PAWS.includes(key.slice(0, 2)) ? was : shown)[key] - next[key];
      // On his own his paws step to where they have to be (steps.js).
      if (his) for (const end of PAWS) for (const of of 'xyzft') rest[end + of] = 0;
      since = 0;
      how = name;
      points = spots;
    }
    asked = next;
    for (let i = 0; i < 4; i++) hop[i] = max(0, hop[i] - dt * 0.4);
    if (!rest) {
      shown = next;
      return;
    }
    since += dt;
    const b = ease(since / BLEND);
    /** @type {Sheet} */
    const before = {};
    for (const key in next) before[key] = next[key] + rest[key];
    shown = mix(next, before, 1 - b);
    // Getting up, his haunches go first: they make room for his hind paws.
    if (!HIS.has(how)) for (const key of ['py', 'my']) shown[key] = next[key] + rest[key] * (1 - b) ** 2;
    paws(next, rest, b);
    if (b >= 1) rest = null;
  }

  return {
    /** @param {Pose|null} at */
    set(at) {
      pose = at;
      motion.away(Boolean(at && !HIS.has(at.how ?? 'stand')));
      if (!at) return;
      group.position.set(at.x, at.y, at.z);
      group.rotation.order = 'YXZ';
      group.rotation.set(at.tilt?.[0] ?? 0, at.turn, at.tilt?.[1] ?? 0);
    },
    /** A finger or a level change needs him at once: no blend from what he did before. */
    get moving() { return Boolean(rest) || (pose !== null && pose.how !== 'stand'); },
    /** Where the thing is that he points at: a direction of length 1 from his eyes, or null. */
    aim(/** @type {readonly number[]|null} */ way) { aimed = way ?? BEHIND; },
    setGuard() {},
    setCalm(/** @type {boolean} */ next) { calm = Boolean(next); },
    /** After his mood has moved in this frame. @param {number} dt @param {number} _held
     *  @param {boolean} [draw] whether a picture follows; without one the figure is left as it is */
    update(dt, _held, draw = true) {
      if (fresh && pose) {
        fresh = false;
        how = pose.how;
        turnWas = pose.turn;
        shown = asked = sheetOf(how, pose.k, pose);
        low = duck(/** @type {any} */ (how), pose.low);
      }
      sheet(dt);
      const turned = pose ? abs(atan2(sin(pose.turn - turnWas), cos(pose.turn - turnWas))) : 0;
      turnWas = pose?.turn ?? turnWas;
      // Faster than a slow look round: on his paws he would screw them into the floor.
      spin = turned > dt ? 1 : max(0, spin - dt / SPIN_REST);
      const roof = pose ? duck(pose.how, pose.low) : 0;
      low = calm || dt <= 0 ? roof : low + clamp(roof - low, -dt * 4, dt * 4);
      const lifted = { ...shown };
      const his = HIS.has(how);
      if (!his) PAWS.forEach((end, i) => { lifted[`${end}y`] += spin * SPIN_LIFT + hop[i]; });
      const off = motion.out.hop > 0 ? motion.out.leap * (1 - low) : 0;
      air = dt <= 0 ? off : air + clamp(off - air, -dt * 7, dt * 10);
      const height = motion.out.hop;
      const falls = dt <= 0 || calm ? 0 : clamp((high - height) / dt * 3, 0, 1);
      high = height;
      down = dt <= 0 ? 0 : down + clamp(falls - down, -dt * 8, dt * 8);
      const now = mood(lifted, motion, { air, down, low });
      const stretched = 1 + (motion.out.stretch - 1) * (1 - low * 0.8);
      // Walking, his paws go where the hill has them; on his own he steps.
      steps.update(now.sheet, his && (rest || !calm) ? dt : 0, (pose?.turn ?? 0) + now.sheet.turn, height > 0);
      drawn = now.sheet;
      if (!draw) return;
      figure.apply(now.sheet, now.face);
      extras?.move(figure.bones, motion.out, SIZE);
      const thin = 1 / sqrt(stretched);
      const { size } = now.sheet;
      figure.group.rotation.y = now.sheet.turn;
      figure.group.scale.set(thin * size, stretched * size, thin * size);
    },
  };
}

/** What a fox that travels takes: `createPip({ travel: TRAVEL })`. */
export const TRAVEL = Object.freeze({ moves: createTravelMoves });
/** @typedef {Readonly<{ moves: typeof createTravelMoves }>} Travel */

/**
 * The same fox with things to do of the game's own: `createPip({ travel: travelWith({ reach: (k) => sheet }) })`, then
 * `act('reach', k, more)`. The sheets are made with poses.js and sheet.js. @param {Own} own @returns {Travel}
 */
export const travelWith = (own) => Object.freeze({
  moves: (figure, motion, group, options) => createTravelMoves(figure, motion, group, { ...options, own }),
});
