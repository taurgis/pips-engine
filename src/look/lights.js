/** @file The light of every picture a game draws: a board, and Pip and the rest on the screens. */

import { DirectionalLight, HemisphereLight } from 'three';

const SKY = 1.55;
/** Without the fill the sky does its share of lighting what lies flat. */
const SKY_ALONE = 1.75;

/**
 * Where the sun of a board stands, what it looks at, and the box its shadow
 * covers, seen from the sun. A game's own: a board that lies flat and one that
 * stands upright are lit from another side.
 * @typedef {{ at: number[], to: number[], left: number, right: number, top: number, bottom: number }} Board
 */

/**
 * Warm sky from above and a low sun from the front left. With `board`, the sun can
 * also cast a shadow over it, and a cool fill comes from behind. The engine decides
 * per quality whether it does cast.
 *
 * @param {import('three').Scene} scene
 * @param {{ board?: Board|null|false }} [options]
 * @returns {DirectionalLight} the sun
 */
export function addLights(scene, { board } = {}) {
  const sun = new DirectionalLight('#fff0d2', 2.35);
  const sky = new HemisphereLight('#fff7df', '#7d70a8', SKY);
  scene.add(sky, sun);
  if (!board) {
    sun.position.set(-4, 8, 7);
    return sun;
  }
  sun.position.fromArray(board.at);
  sun.target.position.fromArray(board.to);
  const { left, right, top, bottom } = board;
  Object.assign(sun.shadow.camera, { left, right, top, bottom, near: 2, far: 32 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  const fill = new DirectionalLight('#b9e8ff', 0.45);
  fill.position.set(8, 6, -10);
  scene.add(sun.target, fill);
  sun.userData = { sky, fill };
  return sun;
}

/**
 * Battery saver leaves the fill from behind out: one light less to work out for
 * every pixel.
 *
 * @param {DirectionalLight} sun from `addLights(scene, { board })`
 * @param {boolean} wanted
 */
export function useFill(sun, wanted) {
  const { sky, fill } = sun.userData;
  fill.visible = wanted;
  sky.intensity = wanted ? SKY : SKY_ALONE;
}
