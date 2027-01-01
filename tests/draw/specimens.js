/**
 * What the drawing test draws: one of each material of the engine (plain, scenery,
 * instanced, tinted, boned, tin, brass, each with its ink line), the whole animals,
 * and Pip, whole and his face close, at the three qualities, with and without a shadow. A part of the
 * engine that draws something new adds its cells here.
 *
 * Quality is how finely a shape is built and how large the shadow map is, as in
 * the games. The ink line and the shadow are tried at every quality, also where
 * a game leaves them out.
 *
 * What a place asks (`setPlace`: the line on a light or a dark floor, the mist) has
 * cells of its own, and so have the fresher colours, which a second renderer draws:
 * they are for a whole page, and only for programs made after them.
 */
import {
  Bone, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, Skeleton, SkinnedMesh,
  Float32BufferAttribute, Group, MeshBasicMaterial, PerspectiveCamera, Uint16BufferAttribute, Vector3,
} from 'three';
import { createAnimals } from '../../src/creatures/animals.js';
import { hedgehog } from '../../src/creatures/animals/hedgehog.js';
import hedgehogSkin from '../../src/creatures/animals/hedgehog-skin.js';
import { bedtimeFace } from '../../src/creatures/extras/bedtime-face.js';
import { nightcap } from '../../src/creatures/extras/nightcap.js';
import { createRigged, shaping } from '../../src/creatures/rig.js';
import { eye, limb } from '../../src/creatures/shapes.js';
import { skinned } from '../../src/creatures/skin.js';
import { createBurst } from '../../src/feel/burst.js';
import { contactShade } from '../../src/look/contact.js';
import { createMotes } from '../../src/look/motes.js';
import { createShafts } from '../../src/look/shafts.js';
import { createRichLight } from '../../src/look/rich-light.js';
import { createPip } from '../../src/fox/Pip.js';
import { blob, box, CLAY, cyl, DETAIL, merge, ring, soft, tube } from '../../src/look/geo.js';
import { actorInk, plainMaterial, sceneInk, sceneryMaterial, soft as toon, tintedMaterial } from '../../src/look/materials.js';
import { rise, soup } from '../../src/world/paint.js';
import { fir, house, sunTree, tree } from '../../src/world/things.js';

export const QUALITIES = ['high', 'balanced', 'saver'];
/** Every pose at Balanced, which is what the old iPad plays; two at the others. */
const POSES = ['idle', 'cheer', 'point', 'wave', 'think', 'oops', 'tired', 'shake', 'lean', 'heave'];
const TINTS = ['#e8604c', '#5aa9e6', '#7bc47f'];

/** A toy with the kinds of shape the games use. `tinted`: its body takes the colour of the instance. */
function toy(quality, tinted = false) {
  const d = DETAIL[quality];
  return merge([
    box({ c: [0, 0.34, 0], size: [0.8, 0.45, 0.6], radius: 0.16, detail: d }, tinted ? CLAY : soft('#e8604c'), tinted ? 1 : 0),
    blob({ c: [0.1, 0.74, 0], r: [0.3, 0.28, 0.28], seg: d.big }, soft('#fff1d6')),
    blob({ c: [0.26, 0.82, 0.25], r: [0.05, 0.06, 0.04], seg: d.small }, '#173f45'),
    cyl({ c: [-0.24, 0.13, 0.32], r: 0.15, len: 0.12, axis: 'z', sides: d.sides }, soft('#44586b')),
    cyl({ c: [0.24, 0.13, 0.32], r: 0.15, len: 0.12, axis: 'z', sides: d.sides }, soft('#44586b')),
    ring({ c: [-0.42, 0.66, 0], radius: 0.16, tube: 0.05, seg: d.ring }, soft('#f2b134')),
  ]);
}

/** A mesh with its ink line over it; `skeleton` for a boned one. */
function inked(geometry, material, ink = actorInk) {
  const body = new Mesh(geometry, material);
  body.add(new Mesh(geometry, ink));
  return [body];
}

/** Three of the same toy, one draw call. With `tints`, each takes a colour of its own. */
function many(geometry, material, tints) {
  const matrix = new Matrix4();
  if (tints) {
    const colours = tints.flatMap((hex) => new Color(hex).toArray());
    geometry.setAttribute('instanceTint', new InstancedBufferAttribute(new Float32Array(colours), 3));
  }
  return [material, actorInk].map((used) => {
    const mesh = new InstancedMesh(geometry, used, 3);
    for (let i = 0; i < 3; i++) {
      matrix.makeRotationY(i * 0.8).scale(new Vector3(0.55, 0.55, 0.55)).setPosition((i - 1) * 0.55, i * 0.22, 0);
      mesh.setMatrixAt(i, matrix);
    }
    return mesh;
  });
}

/** A tail on two bones, bent half way: without skinning it would stand straight up. */
function boned(quality) {
  const geometry = merge([tube({
    path: [[0, 0.05, 0], [0, 0.55, 0], [0, 1.15, 0]], steps: 16, sides: DETAIL[quality].sides,
    radius: (t) => 0.2 - 0.12 * t, color: (t, _theta, out) => out.set(t < 0.6 ? '#e8823c' : '#fff1d6'),
  })]);
  const at = geometry.attributes.position;
  const index = [];
  const weight = [];
  for (let i = 0; i < at.count; i++) {
    const upper = Math.min(1, Math.max(0, (at.getY(i) - 0.4) / 0.4));
    index.push(0, 1, 0, 0);
    weight.push(1 - upper, upper, 0, 0);
  }
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(weight, 4));
  const root = new Bone();
  const tip = new Bone();
  tip.position.y = 0.55;
  root.add(tip);
  const skin = new SkinnedMesh(geometry, plainMaterial);
  skin.add(root);
  skin.updateMatrixWorld(true);
  const skeleton = new Skeleton([root, tip]);
  skin.bind(skeleton);
  const ink = new SkinnedMesh(geometry, actorInk);
  ink.bind(skeleton, skin.bindMatrix);
  tip.rotation.z = -1.4;
  return [skin, ink];
}

/** A small animal of the creature rig: a body, a head that looks aside, two eyes and two legs. */
function creature(quality) {
  const d = DETAIL[quality];
  const kind = {
    long: 1, sounds: [], arrive: { long: 1, from: [0, 0, 0], sounds: [] },
    build: () => [() => [
      { name: 'root', pivot: [0, 0, 0] },
      { name: 'body', in: 'root', pivot: [0, 0.4, 0], shapes: [blob({ c: [0, 0.45, 0], r: [0.3, 0.28, 0.4], seg: d.big }, soft('#c9803f'))] },
      {
        name: 'head', in: 'body', pivot: [0, 0.65, 0.25], shapes: [blob({ c: [0, 0.8, 0.35], r: [0.26, 0.24, 0.24], seg: d.big }, soft('#c9803f'))],
        details: [-1, 1].flatMap((side) => eye({ at: [side * 0.12, 0.85, 0.57], r: 0.07 }, d)),
      },
      ...[-1, 1].map((side) => ({
        name: `leg${side}`, in: 'root', pivot: [side * 0.18, 0.35, 0], shapes: [limb([[side * 0.18, 0.35, 0], [side * 0.2, 0.05, 0.1]], 0.09, '#8a5326', d)],
      })),
    ]],
    moves: () => (bone) => { bone.head.rotation.y = 0.7; },
  };
  let shape;
  for (const step of shaping(kind, d, quality, (made) => { shape = made; })) step();
  return [createRigged(kind, shape).object];
}

/** A whole animal, standing, or asleep or awake with what it wears to bed, large enough to fill its cell. */
function animal(quality, how) {
  const extras = how === 'stand' ? [] : [bedtimeFace(), nightcap()];
  const animals = createAnimals([{ kind: hedgehog, extras }], { preset: quality });
  animals.set(0, { x: 0, y: 0.2, z: 0, turn: 0.7, how, k: 1 });
  animals.object.scale.setScalar(1.8);
  return [animals.object];
}

/** The same animal of one piece: awake, and asleep with its eyes drawn shut. */
const oneSkin = skinned(hedgehog, hedgehogSkin);
function onePiece(quality, how) {
  const animals = createAnimals([{ kind: oneSkin }], { preset: quality });
  animals.set(0, { x: 0, y: 0.2, z: 0, turn: 0.7, how, k: 1 });
  animals.object.scale.setScalar(1.8);
  return [animals.object];
}

/** Lacquered tin and polished brass, as a game asks for them: the toon light with a define. */
const finished = (define) => Object.assign(toon(), { defines: { STANDARD: '', [define]: '' } });
let tin;
let brass;

/** A material of its own that wears the richer light, all three parts. */
let worn;
const rich = () => (worn ??= createRichLight({ shade: { k: 0.6 }, ground: { high: 0.6 }, rim: { wash: 0.3 } }).wear(toon()));

/** Motes at a fixed moment, large enough to be counted. */
function motes() {
  const made = createMotes({ count: 30, box: [[-0.8, 0.8], [0.2, 1.3], [-0.5, 0.5]], size: 0.07, alpha: 1 });
  made.update(7);
  return [made.mesh];
}

function contact() {
  const shade = contactShade();
  shade.position.y = 0.3;
  shade.scale.set(0.9, 1, 0.7);
  return [shade];
}

/** Two shafts of warm light, seen against the dark. */
function shafts() {
  return [createShafts({ list: [[-0.4, 0.5, 0.25, 1], [0.35, 0.35, 0.2, 0.7]], top: 1.4, low: 0, colour: '#fff3c4', alpha: 0.9 }).mesh];
}

/** A burst a moment after it left, seen from the front. Its pieces keep their size at every quality. */
function burst() {
  const parent = new Group();
  const made = createBurst({ parent, camera: new PerspectiveCamera(), colours: TINTS, shape: 'star' });
  made.burst([[0, 0.6, 0]], { count: 9, size: 0.34, speed: 1.6 });
  made.update(0.25);
  return [made.mesh];
}

/** Far land with what stands on it, its light painted in: no lamp shines on it. */
function farLand() {
  const made = soup();
  rise(made, { z: 0, deep: 0.3, crest: (x) => 0.45 + Math.sin(x * 2) * 0.1, colours: ['#286a4c', '#2f7456'], haze: 0.1, wide: 1.2, step: 0.2 }, 0, 1);
  tree(made, [-0.6, 0.45, 0], 0.7, '#1b5540', 0);
  fir(made, [-0.05, 0.4, 0.05], 0.8, '#325c62', 0);
  house(made, [0.35, 0.4, 0.1], 0.45, '#a0705a', 0);
  sunTree(made, [0.75, 0.4, 0], 0.5, ['#5cb04a', '#479a48', '#74c152'], 0);
  return [new Mesh(made.build(), new MeshBasicMaterial({ vertexColors: true, toneMapped: false }))];
}

const MATERIALS = {
  plain: (q) => inked(toy(q), plainMaterial),
  scenery: (q) => inked(toy(q), plainMaterial, sceneInk),
  quiet: (q) => inked(toy(q), sceneryMaterial, sceneInk),
  instanced: (q) => many(toy(q), plainMaterial),
  tinted: (q) => many(toy(q, true), tintedMaterial, TINTS),
  boned,
  creature,
  tin: (q) => inked(toy(q), tin ??= toon('tin')),
  brass: (q) => inked(toy(q), brass ??= finished('PIP_BRASS')),
  rich: (q) => inked(toy(q), rich()),
  burst,
};

/** Pip in a pose, a second and more into it. Time is counted, not measured, so it is always the same moment. */
function pip(quality, pose) {
  const figure = createPip({ preset: quality, seed: 7 });
  figure.setPose(pose === 'idle' ? null : pose);
  for (let i = 0; i < 80; i++) figure.update(1 / 60);
  return [figure.group];
}

/** His head large and to the camera, so that what his skin paints on it is seen. */
function face(quality, pose) {
  const [group] = pip(quality, pose);
  group.rotation.y = 0.36;
  group.scale.setScalar(2);
  group.updateMatrixWorld(true);
  // Wherever the pose has taken his head, it goes to the middle of the picture.
  const head = group.getObjectByName('head').getWorldPosition(new Vector3());
  group.position.set(-head.x, 0.45 - head.y, -head.z);
  return [group];
}

/** A mist that is easy to see, over everything or outside the middle of the cell. */
const MIST = { color: '#dfe9ff', strength: 0.6, grey: 0.4 };
const MIDDLE = [[-0.25, 0.25, 0], [0.25, 0.75, 0]];

/**
 * @typedef {{ name: string, quality: string, shadow: boolean, build: () => import('three').Object3D[],
 *   place?: import('../../src/look/place.js').Place }} Cell
 */

/** What `setPlace` changes, drawn without the fresher colours. @returns {Cell[]} */
function placed() {
  const q = 'balanced';
  const add = (name, what, place) => ({ name: `${q} ${name}`, quality: q, shadow: false, build: () => MATERIALS[what](q), place });
  return [
    add('light floor', 'plain', { floor: 'light' }),
    add('dark floor', 'plain', { floor: 'dark' }),
    add('dark floor instanced', 'instanced', { floor: 'dark' }),
    add('dark floor boned', 'boned', { floor: 'dark' }),
    add('mist', 'quiet', { mist: { ...MIST, soft: 1 } }),
    add('mist round a board', 'quiet', { mist: { ...MIST, around: MIDDLE, soft: 20 } }),
  ];
}

/** Drawn with the fresher colours and lines in the hue of their figure. @returns {Cell[]} */
export function freshCells() {
  const q = 'balanced';
  const add = (name, build, place) => ({ name: `fresh ${name}`, quality: q, shadow: false, build, place });
  return [
    add('plain', () => MATERIALS.plain(q)),
    add('tinted', () => MATERIALS.tinted(q), { floor: 'light' }),
    add('boned', () => MATERIALS.boned(q), { floor: 'dark' }),
    add('pip light floor', () => pip(q, 'idle'), { floor: 'light' }),
    add('pip dark floor', () => pip(q, 'idle'), { floor: 'dark' }),
    add('face', () => face(q, 'idle'), { floor: 'light' }),
  ];
}

/** @returns {Cell[]} */
export function cells() {
  const out = [];
  for (const quality of QUALITIES) {
    for (const shadow of [false, true]) {
      const add = (what, build) => out.push({ name: `${quality} ${what}${shadow ? ' shadow' : ''}`, quality, shadow, build });
      for (const [what, build] of Object.entries(MATERIALS)) add(what, () => build(quality));
      for (const pose of quality === 'balanced' ? POSES : ['idle', 'cheer']) add(`pip ${pose}`, () => pip(quality, pose));
      for (const how of quality === 'balanced' ? ['stand', 'sleep', 'wake'] : ['stand']) add(`hedgehog ${how}`, () => animal(quality, how));
      for (const how of quality === 'balanced' ? ['stand', 'nest'] : ['stand']) add(`hedgehog of one piece ${how}`, () => onePiece(quality, how));
      // At rest, glad and yawning: open eyes, the arches and the shut strokes.
      if (!shadow) for (const pose of ['idle', 'wave', 'tired']) add(`face ${pose}`, () => face(quality, pose));
    }
  }
  out.push({ name: 'balanced far land', quality: 'balanced', shadow: false, build: farLand });
  out.push({ name: 'balanced motes', quality: 'balanced', shadow: false, build: motes });
  out.push({ name: 'balanced contact shade', quality: 'balanced', shadow: false, build: contact });
  out.push({ name: 'balanced shafts', quality: 'balanced', shadow: false, build: shafts });
  return [...out, ...placed()];
}
