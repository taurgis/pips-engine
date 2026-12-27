/**
 * @file Whole animals to pick from, all of one level in one mesh: one picture,
 * one ink line and one shadow, however many there are and of whatever kinds.
 * Each has bones of its own, so that moving it is setting a few numbers; no
 * geometry changes while they move.
 *
 * A game gives the animal itself, not its name, so that only what it uses is in
 * its download:
 * ```
 * import { createAnimals } from 'pips-engine/creatures/animals.js';
 * import { hedgehog } from 'pips-engine/creatures/animals/hedgehog.js';
 * import { nightcap } from 'pips-engine/creatures/extras/nightcap.js';
 *
 * const animals = createAnimals([{ kind: hedgehog, extras: [nightcap()] }], { preset });
 * animals.set(0, { x, y, z, turn, how: 'stand', k: 1 });
 * animals.update(dt, calm);
 * ```
 * A kind is:
 * - `joints`: `[name, parent, place at rest]`, parents first, the first one
 *   `root`. In the animal's own frame: +z is where it looks, +x its left, y 0
 *   the floor.
 * - `neutral`: every number that says how it holds itself, at rest.
 * - `parts(preset)`: the shapes, in the same frame as the joints, each with the
 *   joint it moves with and whether it gets an ink line (animal-parts.js). A
 *   generator may give them in two or three lists (`yield`): each is a step of
 *   its own when a level loads.
 * - `shape(s, pose, moment)`: from `how`, `k`, `far`, `twist` and the time, what
 *   the numbers are now. `s` starts as a copy of `neutral`. Nothing is kept from
 *   one call to the next, so any moment can be drawn, and any `k` in any order.
 * - `bend(rig, s)`: the numbers to the joints.
 *
 * On four legs, quad.js gives `joints`, `neutral` and `bend` from a small plan of
 * the body. A kind may also turn its head its own way (`look`), take longer over
 * a change of pose (`blend`, seconds) and do something on the way (`between`,
 * which returns true when it sees to the feet itself), be drawn at a `size` of
 * its own, and say where an extra is worn (`anchors`).
 *
 * An extra (extras/) is worn by an animal that has the anchors it asks for.
 *
 * What the drawing does for every kind: the pose places the root, the head turns
 * to `pose.look`, a change of `how` goes over softly and lifts the feet that have
 * to move.
 */

import {
  Bone, Group, Matrix4, Skeleton, SkinnedMesh,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { merge } from '../look/geo.js';
import { actorInk, plainMaterial } from '../look/materials.js';
import { toJoint } from './animal-parts.js';
import { ease } from './motion.js';
import { FEET, WRAPS } from './quad-pose.js';

/** @typedef {import('./quad-pose.js').Pose} Pose */
/** @typedef {import('./quad-pose.js').Triple} Triple */
/** @typedef {'high'|'balanced'|'saver'} Preset */
/** @typedef {[string, string|null, Triple][]} Joints */
/** @typedef {Record<string, any>} Anchors */
/**
 * @typedef {{
 *   name: string,
 *   size?: number,
 *   anchors?: Anchors,
 *   joints: Joints,
 *   neutral: Record<string, number>,
 *   parts(preset: Preset): import('./animal-parts.js').Part[] | Iterable<import('./animal-parts.js').Part[]>,
 *   shape(s: Record<string, number>, pose: Pose, moment: import('./habits.js').Moment): void,
 *   bend(rig: import('./quad.js').Rig, s: Record<string, number>): void,
 *   look?(s: Record<string, number>, yaw: number): void,
 *   blend?(from: Record<string, number>, target: Record<string, number>): number|undefined,
 *   between?(s: Record<string, number>, mix: number, from: Record<string, number>,
 *     target: Record<string, number>, calm: boolean): boolean|void,
 * }} Kind
 */
/**
 * Something an animal has on it. `name` says everything that makes its shapes
 * differ, its colours included.
 * @typedef {{
 *   name: string,
 *   joints?(anchors: Anchors): Joints,
 *   neutral?: Record<string, number>,
 *   parts(preset: Preset, anchors: Anchors): import('./animal-parts.js').Part[],
 *   shape?(s: Record<string, number>, pose: Pose, moment: import('./habits.js').Moment): void,
 *   bend?(rig: import('./quad.js').Rig, s: Record<string, number>): void,
 * }} Extra
 */
/**
 * One animal of a level. `size` scales it, its ink line too. `line` says how wide
 * that line is instead, as at size `line`: 1 for one that is drawn large beside
 * figures of size 1. It may not be under 0.72 of `size`, where the line shader
 * no longer reads it.
 * @typedef {{ kind: Kind, extras?: Extra[], size?: number, line?: number }} Entry
 */

const AWAY = 50;
/** Seconds in which one way of holding itself goes over into another. */
const BLEND_S = 0.22;
/** Turning faster than this (radians a second) on the spot is done by treading. */
const TREADS = 1.2;
/** How far a head turns to look at somebody; further, it would reach into the neighbour. */
const LOOK = 0.8;

/** What a kind wears, as one kind. @param {Kind} kind @param {Extra[]} [extras] @returns {Kind} */
function wearing(kind, extras) {
  if (!extras?.length) return kind;
  const anchors = kind.anchors ?? {};
  return {
    ...kind,
    name: [kind.name, ...extras.map((extra) => extra.name)].join(' + '),
    joints: [...kind.joints, ...extras.flatMap((extra) => extra.joints?.(anchors) ?? [])],
    neutral: Object.assign({}, kind.neutral, ...extras.map((extra) => extra.neutral)),
    *parts(preset) {
      const made = kind.parts(preset);
      if (Array.isArray(made)) yield made;
      else yield* made;
      yield extras.flatMap((extra) => extra.parts(preset, anchors));
    },
    shape(s, pose, moment) {
      kind.shape(s, pose, moment);
      for (const extra of extras) extra.shape?.(s, pose, moment);
    },
    bend(rig, s) {
      kind.bend(rig, s);
      for (const extra of extras) extra.bend?.(rig, s);
    },
  };
}

/** One animal of each kind at each quality, made once for the whole visit. @type {Map<string, any>} */
const shapes = new Map();

/** The shapes in two lots with about as many corners each, in their order. */
function halves(/** @type {import('three').BufferGeometry[]} */ list) {
  const corners = (/** @type {import('three').BufferGeometry} */ shape) => shape.attributes.position.count;
  const all = list.reduce((sum, shape) => sum + corners(shape), 0);
  let [n, sum] = [0, 0];
  while (n < list.length - 1 && sum < all / 2) sum += corners(list[n++]);
  return [list.slice(0, n), list.slice(n)];
}

/**
 * Both shapes of a kind: everything, and what gets an ink line. Their vertices
 * name the joints of one animal. Made a piece at a time (each list of its parts,
 * the one shape in two halves, the other), so that no step of loading a level is
 * long.
 * @param {Kind} kind @param {Preset} preset
 */
function* making(kind, preset) {
  const names = kind.joints.map(([name]) => name);
  const own = ({ joint, shape, line }) => {
    const index = names.indexOf(joint);
    if (index < 0) throw new Error(`${kind.name} has no joint ${joint}`);
    return { shape: toJoint(shape.index ? shape : shape.setIndex([...Array(shape.attributes.position.count).keys()]), index), line };
  };
  const made = kind.parts(preset);
  const list = [];
  for (const some of Array.isArray(made) ? [made] : made) {
    list.push(...some.map(own));
    yield;
  }
  const lined = list.filter((each) => each.line).map((each) => each.shape.clone());
  const [some, rest] = halves(list.map((each) => each.shape));
  const first = merge(some);
  yield;
  const second = merge(rest);
  // Their ink lines are worked out already: joining the two halves is quick.
  const solid = mergeGeometries([first, second]);
  first.dispose();
  second.dispose();
  yield;
  shapes.set(`${preset} ${kind.name}`, { solid, line: merge(lined) });
}

/** What is half made. @type {Map<string, Generator>} */
const begun = new Map();

/** The next piece of a kind's shapes, if they are not there yet. */
function further(/** @type {Kind} */ kind, /** @type {Preset} */ preset) {
  const key = `${preset} ${kind.name}`;
  if (shapes.has(key)) return;
  const work = begun.get(key) ?? making(kind, preset);
  begun.set(key, work);
  work.next();
  if (shapes.has(key)) begun.delete(key);
}

/** @param {Kind} kind @param {Preset} preset */
function shapesOf(kind, preset) {
  const key = `${preset} ${kind.name}`;
  while (!shapes.has(key)) further(kind, preset);
  return shapes.get(key);
}

/** Steps a kind: up to three lists of parts and one for what it wears, two halves of one shape, and the
 *  other. One that is not needed does nothing. */
const PIECES = 7;

/** The shapes of a level's animals, made ahead: run the steps one at a time.
 *  @param {Preset} preset @param {readonly (Entry|null)[]} entries @returns {(() => void)[]} */
export const animalSteps = (preset, entries) => entries
  .filter(Boolean)
  .map(({ kind, extras }) => wearing(kind, extras))
  .flatMap((kind) => Array.from({ length: PIECES }, () => () => { further(kind, preset); }));

/** A copy of one animal's shape whose vertices follow the bones from `first` on, `AWAY` under. As in the
 *  other figures, the ink line keeps what starts above 0 from going under it, and the bones put it back.
 *  `thin` scales how far its ink line stands out. */
function copy(geometry, first, thin = 1) {
  const own = geometry.clone();
  const joints = own.getAttribute('skinIndex').array;
  for (let i = 0; i < joints.length; i += 4) joints[i] += first;
  const out = own.getAttribute('inkNormal');
  if (thin !== 1) for (let i = 0; i < out.array.length; i += 1) out.array[i] *= thin;
  return own.translate(0, -AWAY, 0);
}

/** The bones of one animal, each at its place at rest. @param {Kind} kind */
function bonesOf(kind) {
  /** @type {import('./quad.js').Rig} */
  const rig = {};
  const bones = kind.joints.map(([name, parent, rest]) => {
    const bone = new Bone();
    bone.name = name;
    const under = parent ? rig[parent] : null;
    rig[name] = { bone, rest, parent: under ? under.rest : [0, 0, 0] };
    if (under) {
      bone.position.set(rest[0] - under.rest[0], rest[1] - under.rest[1], rest[2] - under.rest[2]);
      under.bone.add(bone);
    }
    return bone;
  });
  return { rig, bones };
}

/** @param {number} a the shorter way round */
const round = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Everybody of a level. `entries[id]` is who `set(id, pose)` moves; an empty one
 * (a game's own figure) keeps its number free. Nobody is seen before it has a
 * place.
 * @param {readonly (Entry|null|undefined)[]} entries
 * @param {{ preset?: Preset }} [options]
 */
export function createAnimals(entries, { preset = 'balanced' } = {}) {
  const object = new Group();
  object.name = 'animals';
  /** @type {Bone[]} */
  const bones = [];
  const inverses = [];
  const byId = new Map();
  const parts = { solid: [], line: [] };

  for (const [id, entry] of entries.entries()) {
    if (!entry) continue;
    const kind = wearing(entry.kind, entry.extras);
    const own = bonesOf(kind);
    const first = bones.length;
    bones.push(...own.bones);
    for (const [, , rest] of kind.joints) inverses.push(new Matrix4().makeTranslation(-rest[0], AWAY - rest[1], -rest[2]));
    const made = shapesOf(kind, preset);
    const size = entry.size ?? kind.size ?? 1;
    const thin = entry.line === undefined ? 1 : Math.max(0.72, entry.line / size);
    parts.solid.push(copy(made.solid, first, thin));
    parts.line.push(copy(made.line, first, thin));
    object.add(own.bones[0]);
    own.bones[0].scale.setScalar(0);
    byId.set(id, {
      kind,
      rig: own.rig,
      size,
      seed: id * 2.39 + 0.7,
      /** @type {Pose|null} */
      pose: null,
      shown: { ...kind.neutral },
      from: { ...kind.neutral },
      target: { ...kind.neutral },
      blend: 1,
      tread: 0,
      step: 0,
      turned: 0,
    });
  }

  const geometries = [];
  let skeleton = null;
  if (byId.size) {
    skeleton = new Skeleton(bones, inverses);
    for (const [which, material] of /** @type {const} */ ([['solid', plainMaterial], ['line', actorInk]])) {
      const geometry = mergeGeometries(parts[which], false);
      for (const each of parts[which]) each.dispose();
      geometries.push(geometry);
      const mesh = new SkinnedMesh(geometry, material);
      mesh.name = which === 'solid' ? 'animals' : 'animals ink';
      mesh.frustumCulled = false;
      if (which === 'solid') mesh.castShadow = true;
      else mesh.userData.ink = true;
      mesh.bind(skeleton, new Matrix4());
      object.add(mesh);
    }
  }

  let time = 0;
  let calm = false;
  /** Without `update` there is no clock to blend by. */
  let ticking = false;

  /** The numbers of this moment, and from them the joints. */
  function apply(p) {
    const { pose, shown, from, target, kind } = p;
    Object.assign(target, kind.neutral);
    kind.shape(target, pose, { t: time + p.seed, seed: p.seed, calm });
    if (pose.look && (pose.how === 'stand' || pose.how === 'peek')) {
      const yaw = round(Math.atan2(pose.look[0] - pose.x, pose.look[2] - pose.z) - pose.turn);
      const to = Math.max(-LOOK, Math.min(LOOK, yaw));
      if (kind.look) kind.look(target, to);
      else target.headYaw = to;
    }
    const mix = ease(0, 1, p.blend);
    for (const key in target) shown[key] = from[key] + (target[key] - from[key]) * mix;
    const ownFeet = mix < 1 && kind.between?.(shown, mix, from, target, calm);
    if (mix < 1 && !ownFeet && shown.flx !== undefined) {
      // A paw that has to move to its new place steps there, it does not slide.
      const bump = Math.sin(Math.PI * mix);
      for (const foot of FEET) {
        const far = Math.hypot(target[`${foot}x`] - from[`${foot}x`], target[`${foot}z`] - from[`${foot}z`]);
        shown[`${foot}y`] += Math.min(0.05, far * 0.6) * bump;
      }
    }
    if (p.tread > 0.01 && shown.flx !== undefined) {
      const wave = Math.sin(p.step);
      for (const [i, foot] of FEET.entries()) shown[`${foot}y`] += Math.max(0, i === 0 || i === 3 ? wave : -wave) * 0.045 * p.tread;
    }
    kind.bend(p.rig, shown);
    const root = p.rig.root.bone;
    root.position.set(pose.x, pose.y, pose.z);
    root.rotation.set(pose.tilt?.[0] ?? 0, pose.turn, pose.tilt?.[1] ?? 0, 'YXZ');
    root.scale.setScalar(p.size);
  }

  /** Start going over from what is shown now to what the next pose asks. */
  function begin(p) {
    Object.assign(p.from, p.shown);
    for (const key of WRAPS) if (p.from[key]) p.from[key] = round(p.from[key]);
    p.blend = 0;
  }

  return {
    /** Add this to the scene. */
    object,
    /** Where one is and how it holds itself; without a pose it is put away, unseen.
     *  @param {number} id @param {Pose|null} pose */
    set(id, pose) {
      const p = byId.get(id);
      if (!p) return;
      if (!pose) {
        p.pose = null;
        p.rig.root.bone.scale.setScalar(0);
        return;
      }
      if (ticking && p.pose && p.pose.how !== pose.how) begin(p);
      p.pose = { ...pose };
      apply(p);
    },
    /** @param {number} dt seconds @param {boolean} still calm motion */
    update(dt, still) {
      ticking = true;
      calm = still;
      time += dt;
      for (const p of byId.values()) {
        const { pose } = p;
        if (!pose) continue;
        p.blend = Math.min(1, p.blend + dt / (p.kind.blend?.(p.from, p.target) ?? BLEND_S));
        const turned = dt > 0 ? Math.abs(round(pose.turn - p.turned)) / dt : 0;
        p.turned = pose.turn;
        const treads = pose.how === 'stand' && turned > TREADS;
        p.tread += ((treads ? 1 : 0) - p.tread) * Math.min(1, dt * 12);
        p.step += dt * 16;
        apply(p);
      }
    },
    /** A finger on one of them. Nothing answers yet (docs/animals.md, AN4).
     *  @param {number} _id @param {number} [_side] */
    poke(_id, _side) {},
    dispose() {
      for (const geometry of geometries) geometry.dispose();
      skeleton?.dispose();
      object.clear();
    },
  };
}
