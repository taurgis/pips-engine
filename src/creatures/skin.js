/**
 * @file An animal of one piece (docs/animals.md, AN2): the balls it was stacked
 * from run into one soft skin, made ahead (skin/make.js), and it looks at you
 * with eyes like Pip's: the dark bead it had is the pupil on a white of its own,
 * and shut, a stroke that hangs down, so that it sleeps instead of squinting.
 *
 * A game asks for it, one kind at a time:
 * ```
 * import { skinned } from 'pips-engine/creatures/skin.js';
 * import rabbitSkin from './rabbit-skin.js';
 * const KINDS = { rabbit: skinned(rabbit, rabbitSkin) };
 * ```
 * The joints, the poses and the balls that measure the animal stay as they are.
 */

import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { paint, tube } from '../look/geo.js';
import { halves, joins, skinStamp } from '../skin/join.js';
import { unpack } from '../skin/pack.js';
import { INK, part } from './animal-parts.js';

/** @typedef {import('./animals.js').Kind & { apart?: RegExp }} Kind */
/** @typedef {'high'|'balanced'|'saver'} Preset */
/** @typedef {import('./animal-parts.js').Part} Part */
/**
 * What a skin's file holds. None for the battery saver: there it stays stacked.
 * @typedef {{ of: string, names: string[], stroke: boolean, high: import('../skin/pack.js').Packed,
 *   balanced: import('../skin/pack.js').Packed }} SkinData
 */

const WHITE = '#ffffff';
/** Corners round a white, a pupil and its spot of light, and along and round a shut eye, at each quality. */
const SEG = {
  high: { white: 14, dark: 12, glint: 7, sides: 4, steps: 4 },
  balanced: { white: 10, dark: 9, glint: 5, sides: 3, steps: 2 },
  saver: { white: 0, dark: 0, glint: 0, sides: 3, steps: 2 },
};
/** Open less than this, the eyes are shut. */
const SHUT = 0.35;

/** The parts of a kind, in the lists it gives them in. @param {Kind} kind @param {Preset} preset @returns {Part[][]} */
function lists(kind, preset) {
  const made = kind.parts(preset);
  return Array.isArray(made) ? [made] : [...made];
}

/** The dark beads that are its eyes, and the spots of light on them. @param {Part[]} all @param {string} colour */
const beads = (all, colour) => all.filter(({ joint, shape }) => joint === 'eyes' && shape.userData.made?.of === 'blob' && shape.userData.made.paint === colour);

/**
 * Where a shape is now and how large: a game may have moved it since it was made.
 * @param {BufferGeometry} shape @returns {{ c: [number, number, number], r: [number, number, number] }}
 */
function box(shape) {
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  const [rx, ry, rz] = halves(shape);
  return { c: [(min.x + max.x) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2], r: [rx, ry, rz] };
}

/**
 * A low dome that looks out to its side: an eye takes a third of the triangles
 * of a ball, and shows the same. `c` its middle, `r` across, up and out.
 */
function dome([x, y, z], [rx, ry, rz], corners, colour) {
  const turn = Math.sign(x) * 0.3;
  const out = new Vector3(Math.sin(turn), 0, Math.cos(turn));
  const side = new Vector3(Math.cos(turn), 0, -Math.sin(turn));
  const at = [x + out.x * rz, y, z + out.z * rz];
  const index = [];
  for (let i = 0; i < corners; i += 1) {
    const a = (i / corners) * Math.PI * 2;
    at.push(x + side.x * Math.cos(a) * rx, y + Math.sin(a) * ry, z + side.z * Math.cos(a) * rx);
    index.push(0, 1 + i, 1 + ((i + 1) % corners));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return part('eyes', paint(geometry, colour), false);
}

/** An eye as his are: the bead it had on a white of its own, and its spot of light. */
function eye({ c, r }, spots, seg) {
  const side = Math.sign(c[0]);
  const white = dome([c[0] - side * r[0] * 0.06, c[1], c[2] - r[2] * 0.2], [r[0] * 1.36, r[1] * 1.32, r[2] * 0.75], seg.white, WHITE);
  const dark = dome([c[0], c[1], c[2] + r[2] * 0.25], [r[0], r[1], r[2] * 0.85], seg.dark, INK);
  const spot = spots.map(({ shape }) => box(shape)).find((each) => Math.sign(each.c[0]) === side);
  if (!spot || !seg.glint) return [white, dark];
  return [white, dark, dome([spot.c[0], spot.c[1], c[2] + r[2] * 1.12], [spot.r[0] * 1.1, spot.r[1] * 1.1, r[2] * 0.1], seg.glint, WHITE)];
}

/** A shut eye: a stroke that hangs down in the middle. */
function stroke({ c: [x, y, z], r }, { sides, steps }) {
  const wide = r[0] * 1.2;
  return part('shut', tube({
    path: [[x - wide, y + r[1] * 0.22, z + r[2] * 0.2], [x, y - r[1] * 0.3, z + r[2] * 0.85], [x + wide, y + r[1] * 0.22, z + r[2] * 0.2]],
    steps, sides, radius: (t) => Math.max(0.006, r[1] * 0.2) * (1 - 0.35 * Math.abs(t * 2 - 1)), color: (t, theta, out) => out.set(INK),
  }), false);
}

/** What joins the skin, at one quality. @param {Kind} kind @param {Preset} preset */
export const joinedOf = (kind, preset) => lists(kind, preset).flat().filter((each) => joins(each, kind.apart));

/**
 * Everything of an animal of one piece but its skin: what does not join, its
 * eyes with their whites and their strokes. Rims round the eyes go.
 * @param {Kind} kind @param {Preset} preset @returns {Part[][]}
 */
export function dressing(kind, preset) {
  const own = lists(kind, preset);
  const dark = beads(own.flat(), INK);
  const spots = beads(own.flat(), WHITE);
  const gone = new Set([...dark, ...(dark.length ? spots : [])]);
  const kept = own.map((list) => list.filter((each) => !gone.has(each) && !joins(each, kind.apart)
    && !(each.joint === 'eyes' && each.shape.userData.made?.of === 'ring')));
  if (!dark.length) return kept;
  const seg = SEG[preset];
  const eyes = dark.map(({ shape }) => box(shape));
  kept[0] = [...eyes.flatMap((bead) => eye(bead, spots, seg)), ...kept[0]];
  kept[kept.length - 1] = [...kept[kept.length - 1], ...eyes.map((bead) => stroke(bead, seg))];
  return kept;
}

/**
 * The animal as it was, with the strokes its shut eyes are: at the battery
 * saver's few triangles one skin comes out as a lump, and legs and marks are
 * lost.
 * @param {Kind} kind @returns {Part[][]}
 */
function stacked(kind) {
  const own = lists(kind, 'saver');
  const shut = beads(own.flat(), INK).map(({ shape }) => stroke(box(shape), SEG.saver));
  return [...own.slice(0, -1), [...own[own.length - 1], ...shut]];
}

/** The skin as a part: it follows the joints it names, and gets the ink line. */
function skinPart(kind, data, preset) {
  const {
    position, normal, color, joints, weights, index,
  } = unpack(data[preset]);
  const names = kind.joints.map(([name]) => name);
  const own = data.names.map((name) => {
    const at = names.indexOf(name);
    if (at < 0) throw new Error(`${kind.name} has no joint ${name}: make its skin again`);
    return at;
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  // The way the soft shapes face, not that of its few triangles: the light falls evenly over it.
  // How long each is says how far the ink line may stand out there (skin/make.js).
  geometry.setAttribute('inkNormal', new BufferAttribute(normal, 3));
  const unit = Float32Array.from(normal);
  for (let i = 0; i < unit.length; i += 3) {
    const long = Math.hypot(unit[i], unit[i + 1], unit[i + 2]) || 1;
    for (let n = 0; n < 3; n += 1) unit[i + n] /= long;
  }
  geometry.setAttribute('normal', new BufferAttribute(unit, 3));
  geometry.userData.inked = true;
  geometry.setAttribute('color', new BufferAttribute(color, 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(position.length / 3), 1));
  const follows = new Uint16Array(joints.length);
  for (let i = 0; i < joints.length; i += 1) follows[i] = weights[i] > 0 ? own[joints[i]] : 0;
  geometry.setAttribute('skinIndex', new BufferAttribute(follows, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weights, 4));
  // It comes with its joints: nobody gives it one.
  geometry.userData.follows = true;
  return part(data.names[0], geometry);
}

/** Whether it has the dark beads that get a stroke when shut; other eyes close as they did. @param {Kind} kind */
export const strokes = (kind) => beads(lists(kind, 'high').flat(), INK).length > 0;

/**
 * The mark of the shapes a kind has now. A game's test holds it against the `of`
 * of each skin, so that a changed shape is not left with an old skin.
 * @param {Kind} kind
 */
export const stampOf = (kind) => skinStamp(joinedOf(kind, 'high'));

/**
 * @param {Kind} kind @param {SkinData} data @returns {Kind}
 */
export function skinned(kind, data) {
  const eyes = kind.joints.find(([name]) => name === 'eyes');
  return {
    ...kind,
    name: `${kind.name} of one piece`,
    joints: eyes ? [...kind.joints, ['shut', 'head', eyes[2]]] : kind.joints,
    *parts(preset) {
      if (preset === 'saver') {
        yield* stacked(kind);
        return;
      }
      // The skin comes with the first list, so that a level loads in as many steps as before.
      const [first, ...rest] = dressing(kind, preset);
      yield [skinPart(kind, data, preset), ...first];
      yield* rest;
    },
    bend(rig, s) {
      kind.bend(rig, s);
      if (!data.stroke || !rig.shut) return;
      // Each goes flat where it is, to a line with nothing to see, so that nothing leaps across the face.
      const shut = s.eyes < SHUT;
      rig.shut.bone.scale.set(1, shut ? 1 : 0, shut ? 1 : 0);
      if (shut) rig.eyes.bone.scale.set(1, 0, 0);
    },
  };
}
