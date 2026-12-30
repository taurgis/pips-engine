/**
 * @file What one place of a game asks of its picture, so that the board stands out
 * (docs/plan.md 5c, R3): the line round the figures suits the floor, the surroundings
 * step back, and the light from below has the colour of the place. A game sets it as
 * it opens a level; without a place everything looks as before.
 *
 * "Extra clear" (CL4) is a setting a grown-up may turn on: the same place, with a
 * thicker line or edge and with surroundings that step far back and lose most of
 * their colour.
 *
 * The line materials are shared by every screen of a game, also by one that draws
 * with a renderer of its own (a start screen). So the line of a place is on them
 * only while this renderer draws.
 */

import { Color, Vector2, Vector3 } from 'three';
import { setMist } from './materials.js';

/** On a light floor the line is darker and thicker; `width` is a factor. */
const ON_LIGHT = { ink: '#12353b', dark: 0.03, width: 1.8 };
/** On a dark or middling floor the line stays, and a light edge comes round it. */
const EDGE = { color: '#fff8e6', width: 0.05, back: 0.25 };
/** What "Extra clear" makes of a place: factors on the line and the edge, and the least the mist takes away. */
const EXTRA = { line: 1.26, edge: 1.7, strength: 0.7, grey: 0.8 };
/** A box this far from every pixel. */
const NOWHERE = -1e5;
/** Over so many CSS px the mist comes up round the board: shorter, and its shape shows. */
const SOFT = 140;

/**
 * @typedef {Object} Place
 * @property {'light'|'dark'} [floor] what the figures stand on: `light` (a mat, ice, a pale tunnel) makes
 *   their line darker and thicker, `dark` (a wreck, a roof, a pond) puts a light edge round it
 * @property {{ width?: number, edge?: number, back?: number }} [line] changes to that: the width of the
 *   line, the width of the light edge, and how far back in depth the edge lies (0.02 at most where
 *   figures overlap)
 * @property {{ color?: string, strength?: number, grey?: number, around?: number[][], soft?: number }} [mist]
 *   the surroundings: what scenery goes towards (paler by day, darker by night), how far (0 to 1), how much of
 *   its colour it loses (0 to 1), the corners of the board in the world (outside them it mists; an empty list: everywhere) and over how
 *   many CSS px it comes up. Only materials `withMist` has seen take it.
 * @property {Place['mist']} [extraMist] what "Extra clear" changes of that mist: corners that lie closer
 *   round the board, a colour that sets the pieces off better
 * @property {import('three').ColorRepresentation} [below] the light from below
 */

/** How a line was before any place changed it. @type {WeakMap<object, { width: number, ink: Color, dark: number }>} */
const first = new WeakMap();

/** @param {any} material */
function baseOf(material) {
  let base = first.get(material);
  if (!base) {
    const { uThickness, uInk, uDark } = material.uniforms;
    base = { width: uThickness.value, ink: uInk.value.clone(), dark: uDark.value };
    first.set(material, base);
  }
  return base;
}

/**
 * @param {Object} of
 * @param {any} of.renderer after `splitByKind`
 * @param {any} of.scene
 * @param {any} of.camera
 * @param {{ actor: any, scene: any }} of.ink
 * @param {boolean} [of.fresh] the lines take the hue of the figure
 */
export function createPlaces({ renderer, scene, camera, ink, fresh = false }) {
  const actor = ink.actor?.uniforms?.uOwn ? ink.actor : null;
  const sky = scene.children.find((child) => child.isHemisphereLight);
  const ground = sky ? sky.groundColor.clone() : null;
  let tinted = false; // a place has given the light from below its colour
  if (actor) baseOf(actor);
  for (const line of [ink.actor, ink.scene]) {
    if (line?.uniforms?.uOwn) line.uniforms.uOwn.value = fresh ? 1 : 0;
  }

  /** @type {any} */
  let edge = null; // the material of the light edge, once a place asks for one
  let edged = false;
  /** @type {Place['mist']|null} */
  let mist = null;
  let extra = false;
  /** @type {Place|null|undefined} */
  let current = null;
  const point = new Vector3();
  const size = new Vector2();
  const box = [0, 0, 0, 0];

  // The light edge is one more draw of what wears the actor line, just before it. Not of a mesh with
  // `userData.edge = false`: round a sign of small flat parts it fills the gaps and reads as a box.
  const drawDirect = renderer.renderBufferDirect;
  if (typeof drawDirect === 'function') {
    renderer.renderBufferDirect = (view, world, geometry, material, object, group) => {
      if (edged && material === actor && object.userData.edge !== false) drawDirect(view, world, geometry, edge, object, group);
      drawDirect(view, world, geometry, material, object, group);
    };
  }

  /** The rectangle of the board in pixels of the drawing buffer, as the camera stands now. */
  function boxOf(around) {
    camera.updateMatrixWorld();
    renderer.getDrawingBufferSize(size);
    box[0] = Infinity;
    box[1] = Infinity;
    box[2] = -Infinity;
    box[3] = -Infinity;
    for (let i = 0; i < around.length; i++) {
      point.fromArray(around[i]).project(camera);
      const x = (point.x + 1) / 2 * size.x;
      const y = (point.y + 1) / 2 * size.y;
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
    return box;
  }

  /** The actor line of the place that is set; null without one.
   *  @type {{ width: number, ink: Color, dark: number } | null} */
  let line = null;
  /** What was on the material before a picture: it goes back after it. */
  const before = { width: 0, ink: new Color(), dark: 0 };

  /** @param {{ width: number, ink: Color, dark: number }} from */
  function putLine(from) {
    const { uThickness, uInk, uDark } = actor.uniforms;
    uThickness.value = from.width;
    uInk.value.copy(from.ink);
    uDark.value = from.dark;
  }

  // The mist is only for pictures of this board: another screen that shares a material stays clear.
  const draw = renderer.render.bind(renderer);
  const asked = { color: '#ffffff', strength: 0, grey: 0, box, soft: 1 };
  function drawMisted(world, view) {
    if (!mist || world !== scene) {
      draw(world, view);
      return;
    }
    if (mist.around?.length) boxOf(mist.around);
    // Without corners everything goes: a box far off, or a clear spot shows in the corner of the screen.
    else box.fill(NOWHERE);
    asked.color = mist.color ?? '#ffffff';
    asked.strength = mist.strength ?? 0;
    asked.grey = mist.grey ?? 0;
    asked.soft = (mist.soft ?? SOFT) * renderer.getPixelRatio();
    setMist(asked);
    draw(world, view);
    setMist();
  }
  renderer.render = (world, view) => {
    if (!line) {
      drawMisted(world, view);
      return;
    }
    const { uThickness, uInk, uDark } = actor.uniforms;
    before.width = uThickness.value;
    before.ink.copy(uInk.value);
    before.dark = uDark.value;
    putLine(line);
    try {
      drawMisted(world, view);
    } finally {
      putLine(before);
    }
  };

  /** @param {Place|null} place @param {boolean} clearer */
  function setLine(place, clearer) {
    if (!actor) return;
    const base = baseOf(actor);
    const floor = place?.floor;
    const changes = place?.line ?? {};
    const light = floor === 'light';
    // On a dark floor the light edge grows instead of the line.
    line = place ? {
      width: (changes.width ?? base.width * (light ? ON_LIGHT.width : 1)) * (clearer && floor !== 'dark' ? EXTRA.line : 1),
      ink: light ? new Color(ON_LIGHT.ink) : base.ink.clone(),
      dark: light ? ON_LIGHT.dark : base.dark,
    } : null;
    edged = floor === 'dark';
    if (!edged) return;
    if (!edge) {
      edge = actor.clone();
      edge.uniforms.uOwn.value = 0;
      edge.uniforms.uInk.value = new Color(EDGE.color);
    }
    edge.uniforms.uThickness.value = (changes.edge ?? EDGE.width) * (clearer ? EXTRA.edge : 1);
    edge.uniforms.uBack.value = changes.back ?? EDGE.back;
  }

  /** @param {Place|null} [place] none: as before, also with "Extra clear" on */
  function set(place) {
    current = place;
    setLine(place ?? null, extra);
    mist = place?.mist ?? null;
    if (extra && mist) {
      mist = { ...mist, ...place.extraMist };
      mist.strength = Math.max(mist.strength ?? 0, EXTRA.strength);
      mist.grey = Math.max(mist.grey ?? 0, EXTRA.grey);
    }
    // Untouched unless a place names it: a game may colour its sky's light itself.
    if (ground && place?.below !== undefined) {
      sky.groundColor.set(place.below);
      tinted = true;
    } else if (tinted) {
      sky.groundColor.copy(ground);
      tinted = false;
    }
  }

  return {
    set,
    /** "Extra clear": applies to the place that is set now, and to those after it. @param {boolean} on */
    setExtraClear(on) {
      if (extra === Boolean(on)) return;
      extra = Boolean(on);
      set(current);
    },
  };
}
