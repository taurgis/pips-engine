/**
 * @file What one place of a game asks of its picture, so that the board stands out
 * (docs/plan.md 5c, R3): the line round the figures suits the floor, the surroundings
 * step back, and the light from below has the colour of the place. A game sets it as
 * it opens a level; without a place everything looks as before.
 */

import { Color, Vector2, Vector3 } from 'three';
import { setMist } from './materials.js';

/** On a light floor the line is darker and thicker; `width` is a factor. */
const ON_LIGHT = { ink: '#12353b', dark: 0.03, width: 1.8 };
/** On a dark or middling floor the line stays, and a light edge comes round it. */
const EDGE = { color: '#fff8e6', width: 0.05, back: 0.25 };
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
 *   its colour it loses (0 to 1), the corners of the board in the world (outside them it mists) and over how
 *   many CSS px it comes up. Only materials `withMist` has seen take it.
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

  // The mist is only for pictures of this board: another screen that shares a material stays clear.
  const draw = renderer.render.bind(renderer);
  const asked = { color: '#ffffff', strength: 0, grey: 0, box, soft: 1 };
  renderer.render = (world, view) => {
    if (!mist || world !== scene) {
      draw(world, view);
      return;
    }
    if (mist.around?.length) boxOf(mist.around);
    else box.fill(0);
    asked.color = mist.color ?? '#ffffff';
    asked.strength = mist.strength ?? 0;
    asked.grey = mist.grey ?? 0;
    asked.soft = (mist.soft ?? SOFT) * renderer.getPixelRatio();
    setMist(asked);
    draw(world, view);
    setMist();
  };

  /** @param {'light'|'dark'|undefined} floor @param {NonNullable<Place['line']>} changes */
  function setLine(floor, changes) {
    if (!actor) return;
    const base = baseOf(actor);
    const light = floor === 'light';
    const { uThickness, uInk, uDark } = actor.uniforms;
    uThickness.value = changes.width ?? base.width * (light ? ON_LIGHT.width : 1);
    if (light) uInk.value.set(ON_LIGHT.ink);
    else uInk.value.copy(base.ink);
    uDark.value = light ? ON_LIGHT.dark : base.dark;
    edged = floor === 'dark';
    if (!edged) return;
    if (!edge) {
      edge = actor.clone();
      edge.uniforms.uOwn.value = 0;
      edge.uniforms.uInk.value = new Color(EDGE.color);
    }
    edge.uniforms.uThickness.value = changes.edge ?? EDGE.width;
    edge.uniforms.uBack.value = changes.back ?? EDGE.back;
  }

  return {
    /** @param {Place|null} [place] none: as before */
    set(place) {
      setLine(place?.floor, place?.line ?? {});
      mist = place?.mist ?? null;
      // Untouched unless a place names it: a game may colour its sky's light itself.
      if (ground && place?.below !== undefined) {
        sky.groundColor.set(place.below);
        tinted = true;
      } else if (tinted) {
        sky.groundColor.copy(ground);
        tinted = false;
      }
    },
  };
}
