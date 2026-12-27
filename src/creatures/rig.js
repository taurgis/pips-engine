/**
 * @file How a creature of one mesh is made. Its parts are glued into one skinned
 * mesh, so that it costs one picture and one ink line however many parts move;
 * each part is a bone, and no geometry changes while it moves.
 *
 * A creature stands with the ground at y = 0 and faces +z. A kind is:
 * - `long`, `sounds`: what it does at a tap.
 * - `arrive`: `{ long, from, sounds }`, how it comes. `from` is where it is at
 *   first.
 * - `build(detail, preset)`: a few functions that each make some of the parts,
 *   so that no picture has to make them all. A part is
 *   `{ name, in?, pivot, shapes?, details?, blend?, most? }`. Shapes and pivots
 *   are in the creature's own coordinates. `in` is the part it sits on, listed
 *   before it. `shapes` get the ink line, `details` do not. `blend: [other,
 *   from, to]`: between these heights the vertices go over to the bone `other`,
 *   so that a neck bends. A shape that brings `skinIndex` and `skinWeight` of its
 *   own keeps them: up to four bones for a vertex, counted as the parts are
 *   listed (Uint16 and Float32, as the rig makes them). `most` is for a part
 *   that will hang loose: how far it may swing. Nothing reads it yet.
 *   The creature itself hangs from a part named `root`; what it has with it
 *   does not.
 * - `moves(rig)`: gives `(bone, moment)`, which places the bones, at rest each
 *   time, from the moment alone. `moment.what` is 'live', 'act' or 'arrive'.
 *   `rig` is `{ bone, where, lay }`: the bones by name, `where(name, point)` for
 *   where a point of the creature at rest has gone, and `lay(numbers)`, which a
 *   kind may call between working out its pose as numbers and putting them on
 *   the bones, so that something can be laid over them (the `overlay` option).
 *
 * When a creature goes from one thing to the next, the last pose goes over into
 * it. How is `goOver`: `straight` unless a game gives its own.
 */

import {
  Bone, BufferAttribute, Group, Matrix4, Quaternion, Skeleton, SkinnedMesh, Vector3,
} from 'three';
import { merge } from '../look/geo.js';
import { actorInk, plainMaterial } from '../look/materials.js';
import { ease } from './motion.js';

/**
 * @typedef {{ name: string, in?: string, pivot: number[], shapes?: any[], details?: any[],
 *   blend?: [string, number, number], most?: number }} Part
 */
/** @typedef {{ what: 'live'|'act'|'arrive', t: number, calm: boolean }} Moment */
/** @typedef {(bone: Record<string, any>, moment: Moment) => void} Move */
/**
 * @typedef {{ bone: Record<string, any>, where(name: string, point: number[]): number[],
 *   lay(numbers: Record<string, any>): void }} Rig
 */
/**
 * @typedef {{ long: number, sounds: [number, any][], arrive: { long: number, from: number[], sounds: [number, any][] },
 *   build(detail: any, preset: any): (() => Part[])[], moves(rig?: Rig): Move }} Kind
 */
/** @typedef {{ solid: any, line: any, bones: { name: string, parent: number, at: number[] }[] }} Shape */
/**
 * What `goOver` works with: the bones as the kind has just placed them, and how
 * each stood when the last thing ended.
 * @typedef {{ kind: any, bones: Bone[], from: { at: Vector3, turn: Quaternion, size: Vector3 }[] }} Rigged
 */
/**
 * Given once for a creature. It returns what is called for every picture of a
 * going over, with the time `t` of what is done now, the time `since` it began
 * on the same clock, and whether this is its first picture. It moves the bones
 * back towards `from`, and gives false once nothing is left to do.
 * @typedef {(rigged: Rigged) => (t: number, since: number, first: boolean) => boolean} GoOver
 */
/**
 * What `overlay` gets beside the numbers: the seconds since the last picture of
 * the same thing (0 when there is none), how fast the whole creature went in the
 * picture before, in its own units a second, and calm motion.
 * @typedef {{ dt: number, speed: number, calm: boolean }} Since
 */
/**
 * @typedef {{ object: Group, long: number, sounds: [number, any][],
 *   arrive: { long: number, from: any, sounds: [number, any][] },
 *   pose(what: string, t: number, calm?: boolean): void, poke(side?: number): void, dispose(): void }} Creature
 */

/** Seconds in which the last pose goes over into the next thing, with `straight`. @type {number} */
export const BLEND_S = 0.3;
/**
 * The ink line of the figures keeps above the ground for whoever stands on it. A
 * creature may go under it, into water or into its home, so its line rests far
 * below, where nothing is held.
 */
const INK_REST = 100;

function skin(geometry, pick) {
  if (geometry.attributes.skinIndex && geometry.attributes.skinWeight) return geometry;
  const at = geometry.attributes.position;
  const index = new Uint16Array(at.count * 4);
  const weight = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i += 1) {
    const [a, b, k] = pick(at.getY(i));
    index.set([a, b], i * 4);
    weight.set([1 - k, k], i * 4);
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  return geometry;
}

/** Which bones each vertex of a part follows. */
function follower(part, self, names) {
  if (!part.blend) return () => [self, self, 0];
  const [other, from, to] = part.blend;
  const bone = names.indexOf(other);
  return (y) => [self, bone, Math.max(0, Math.min(1, (y - from) / (to - from)))];
}

/** The bones of the parts, and what is drawn of them and what gets a line. @param {Part[]} parts */
function sorted(parts) {
  const names = parts.map((part) => part.name);
  const bones = parts.map((part) => {
    const parent = part.in ? names.indexOf(part.in) : -1;
    const under = parent < 0 ? [0, 0, 0] : parts[parent].pivot;
    return { name: part.name, parent, at: part.pivot.map((v, i) => v - under[i]) };
  });
  const solid = [];
  const line = [];
  parts.forEach((part, self) => {
    const pick = follower(part, self, names);
    for (const geometry of part.shapes ?? []) {
      skin(geometry, pick);
      solid.push(geometry);
      line.push(geometry.clone());
    }
    for (const geometry of part.details ?? []) solid.push(skin(geometry, pick));
  });
  return { bones, solid, line };
}

/**
 * The making of one shape in small steps: its parts, then the solid glued, then
 * the ink line. `done` gets it when the last step has run.
 * @param {Kind} kind @param {any} detail of `DETAIL` @param {any} preset the quality
 * @param {(shape: Shape) => void} done
 * @returns {(() => void)[]}
 */
export function shaping(kind, detail, preset, done) {
  /** @type {Part[]} */
  const parts = [];
  let half;
  let solid;
  return [
    ...kind.build(detail, preset).map((make) => () => { parts.push(...make()); }),
    () => {
      half = sorted(parts);
      solid = merge(half.solid);
    },
    () => done({ solid, line: merge(half.line).translate(0, -INK_REST, 0), bones: half.bones }),
  ];
}

/**
 * Every bone straight from where it stood to where it is now, in `BLEND_S`
 * seconds, turning the shorter way.
 * @type {GoOver}
 */
export function straight({ bones, from }) {
  return (t, since) => {
    const k = ease(0, 1, (t - since) / BLEND_S);
    if (t < since || k >= 1) return false;
    bones.forEach((b, i) => {
      b.position.lerpVectors(from[i].at, b.position, k);
      // The other way about: a quaternion may not be told to go over into itself.
      b.quaternion.slerp(from[i].turn, 1 - k);
      b.scale.lerpVectors(from[i].size, b.scale, k);
    });
    return true;
  };
}

/**
 * One creature from its kind and a shape of it (`shaping`). Its mesh is named
 * `name`, its ink line `name ink`.
 * @param {Kind} kind @param {Shape} shape
 * @param {{ name?: string, goOver?: GoOver,
 *   overlay?: ((numbers: Record<string, any>, since: Since) => void)|null }} [options]
 * @returns {Creature}
 */
export function createRigged(kind, shape, { name = 'creature', goOver = straight, overlay = null } = {}) {
  const object = new Group();
  const mesh = new SkinnedMesh(shape.solid, plainMaterial);
  mesh.name = name;
  const bones = shape.bones.map((spec) => {
    const bone = new Bone();
    bone.name = spec.name;
    bone.position.fromArray(spec.at);
    return bone;
  });
  shape.bones.forEach(({ parent }, i) => (parent < 0 ? mesh : bones[parent]).add(bones[i]));
  mesh.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);
  mesh.bind(skeleton);
  const ink = new SkinnedMesh(shape.line, actorInk);
  ink.name = `${name} ink`;
  ink.userData.ink = true;
  ink.bind(skeleton, new Matrix4().makeTranslation(0, INK_REST, 0));
  object.add(mesh, ink);
  // It reaches outside where it rests: it may leap, lie down, and go under the ground.
  mesh.frustumCulled = false;
  ink.frustumCulled = false;

  const bone = Object.fromEntries(bones.map((b) => [b.name, b]));
  const inverse = new Matrix4();
  const point = new Vector3();
  /** Where a point of the creature at rest that sits on bone `on` is now. */
  function where(on, at) {
    mesh.updateWorldMatrix(true, true);
    const own = skeleton.bones.indexOf(bone[on]);
    point.fromArray(at).applyMatrix4(skeleton.boneInverses[own]).applyMatrix4(bone[on].matrixWorld);
    return point.applyMatrix4(inverse.copy(mesh.matrixWorld).invert()).toArray();
  }
  /** @type {Since} */
  const passed = { dt: 0, speed: 0, calm: false };
  const went = new Vector3();
  const lay = (numbers) => overlay?.(numbers, passed);
  const move = kind.moves({ bone, where, lay });

  const from = bones.map(() => ({ at: new Vector3(), turn: new Quaternion(), size: new Vector3() }));
  const over = goOver({ kind, bones, from });
  let last = { what: '', t: 0 };
  /** @type {number|null} when the going over began, on the clock of what is done now */
  let since = null;
  let first = false;

  /** Remember how it stands, when something else begins and may not jump. */
  function note(what, t) {
    const begins = what !== last.what || (what === 'act' && t < last.t);
    if (begins) {
      // Arriving and calm motion begin at once; the rest goes over.
      const soft = (what === 'live' || what === 'act') && last.what !== '' && last.what !== 'calm';
      // A tap starts its own clock, so what it does is timed from there.
      since = soft ? (what === 'act' ? 0 : t) : null;
      first = soft;
      if (soft) {
        bones.forEach((b, i) => {
          from[i].at.copy(b.position);
          from[i].turn.copy(b.quaternion);
          from[i].size.copy(b.scale);
        });
      }
    }
    passed.dt = !begins && t > last.t ? t - last.t : 0;
    last = { what, t };
  }

  /** @type {Creature} */
  const creature = {
    object,
    long: kind.long,
    sounds: kind.sounds,
    arrive: kind.arrive,
    pose(what, t, calm = false) {
      const doing = what === 'act' || what === 'arrive' ? what : 'live';
      note(calm ? 'calm' : doing, t);
      passed.calm = calm;
      bones.forEach((b, i) => {
        b.position.fromArray(shape.bones[i].at);
        b.quaternion.identity();
        b.scale.set(1, 1, 1);
      });
      // In calm motion it does not travel: it is simply there, and breathes.
      move(bone, { what: calm ? 'live' : doing, t: Math.max(0, t), calm });
      if (since !== null) {
        if (!over(t, since, first)) since = null;
        first = false;
      }
      if (overlay && bone.root) {
        passed.speed = passed.dt ? bone.root.position.distanceTo(went) / passed.dt : 0;
        went.copy(bone.root.position);
      }
    },
    // A finger on it. Nothing answers yet (docs/animals.md, AN4).
    poke() {},
    dispose() {
      shape.solid.dispose();
      shape.line.dispose();
      skeleton.dispose();
      object.clear();
    },
  };
  creature.pose('live', 0);
  return creature;
}
