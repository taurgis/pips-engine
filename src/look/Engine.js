/**
 * @file Renderer, scene, camera and lights of a board, at one of three qualities.
 *
 * Without a `quality` the engine picks one for the device, steps down once frames
 * stay slow, and climbs at a level load once they stay fast (`quality.js`). A step
 * changes resolution, shadows and ink at once; after a step down the detail of the
 * models follows at the next level, because they read `preset`.
 *
 * The shadow map is redrawn with every lively picture, and otherwise only ten
 * times a second: the scenery never moves and the figures hardly do.
 *
 * With `fresh` and `setPlace` (`place.js`) the board stands out from its surroundings,
 * and more so with `setExtraClear`.
 */

import {
  Color, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { splitByKind } from './kinds.js';
import { addLights, useFill } from './lights.js';
import { actorInk, installFreshShade, installToonShading, sceneInk } from './materials.js';
import { createTicker } from './pace.js';
import { createPlaces } from './place.js';
import { createAutoQuality, QUALITY } from './quality.js';
import { installSoftShadow } from './shadow.js';
import { warmDraw } from './warm.js';
import { watchShaders } from './watch-shaders.js';

// On import, as the games did: a shelf that draws before any board has the soft look too.
installToonShading();
installSoftShadow();

/** How often the shadows follow a figure that breathes. */
const SHADOW_FPS = 10;

/** What `quality.js` wants to know about this device. @param {any} renderer */
export function describeDevice(renderer) {
  const nav = /** @type {any} */ (window.navigator);
  return {
    userAgent: nav.userAgent,
    platform: nav.platform,
    maxTouchPoints: nav.maxTouchPoints,
    cores: nav.hardwareConcurrency,
    memory: nav.deviceMemory,
    maxTextureSize: renderer.capabilities.maxTextureSize,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    modern: typeof (/** @type {any} */ (Array.prototype).toSorted) === 'function',
  };
}

/**
 * For a while: a canvas that is off the page holds on to its buffers, tens of MB
 * on a tablet. This gives them back; the next `setSize` asks for them again.
 *
 * @param {import('three').WebGLRenderer} renderer
 */
export function rest(renderer) {
  renderer.setSize(1, 1, false);
}

/**
 * For good: also gives the WebGL context back, which `dispose` alone does not
 * promise. The canvas is then of no more use.
 *
 * @param {import('three').WebGLRenderer} renderer
 */
export function close(renderer) {
  renderer.dispose();
  renderer.forceContextLoss();
}

/**
 * @typedef {Object} EngineOptions
 * @property {import('./types.js').QualityPreset} [quality] none: the engine picks
 * @property {'auto'|'steady'} [pace] how a slow device is met (IM4, `steady.js`); without it, as before. The
 *   game then gives `engine.beat` to its loop (`pace.js`)
 * @property {Readonly<Record<import('./types.js').QualityPreset, Readonly<import('./quality.js').Quality>>>} [table] a game's own qualities
 * @property {import('three').ToneMapping} [tone] the game's curve (`tone.js`)
 * @property {import('./lights.js').Board} [board] where the sun of the board stands
 * @property {{ actor: import('three').Material, scene: import('three').Material }} [ink] a game's own ink
 *   lines, which the quality shows and hides; without it, those of `materials.js`
 * @property {boolean} [fresh] fresher colours, lines in the hue of their figure, and a line round the
 *   figures on Battery saver too. For the whole page: give it to the first engine, before anything draws
 */

/**
 * @param {HTMLCanvasElement} canvas
 * @param {EngineOptions} [options]
 */
export function createEngine(canvas, { quality, pace, table = QUALITY, tone, board, ink = { actor: actorInk, scene: sceneInk }, fresh = false } = {}) {
  if (fresh) installFreshShade();
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  watchShaders(renderer, canvas);
  splitByKind(renderer);
  if (tone !== undefined) renderer.toneMapping = tone;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  // A long lens: the board looks almost flat on, and near and far stay alike.
  const camera = new PerspectiveCamera(22, 1, 1, 200);
  const sun = addLights(scene, { board });
  const shadows = createTicker(SHADOW_FPS);
  const places = createPlaces({ renderer, scene, camera, ink, fresh });

  const auto = createAutoQuality(describeDevice(renderer), quality, table, { pace });
  let waiting = false; // a change that a picture at rest takes on
  let extraClear = false;
  let width = 1;
  let height = 1;

  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(auto.pixelRatio(window.devicePixelRatio, width, height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function apply() {
    const settings = table[auto.preset];
    // Three.js rebuilds the programs by itself when a light stops casting.
    sun.castShadow = settings.shadows;
    if (board) useFill(sun, settings.fill);
    if (sun.shadow.mapSize.x !== settings.shadowMapSize) {
      sun.shadow.mapSize.set(settings.shadowMapSize, settings.shadowMapSize);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    ink.actor.visible = settings.actorInk || fresh || extraClear;
    ink.scene.visible = settings.sceneInk;
    renderer.shadowMap.needsUpdate = true;
    resize();
    waiting = false;
  }
  apply();

  return {
    canvas,
    renderer,
    scene,
    camera,
    get preset() { return auto.preset; },
    /** Ms between two moving pictures, for `createPace().frame`; 0: every frame. */
    get beat() { return auto.beat; },
    get width() { return width; },
    get height() { return height; },
    resize,
    /** A preset fixes the quality; anything else goes back to automatic. @param {string} [next] */
    setQuality(next) {
      auto.choose(next);
      apply();
    },
    /** A level is about to be built: the one moment the quality may go up. */
    nextLevel() {
      if (auto.nextLevel() || waiting) apply();
    },
    /**
     * What the place of this level asks, so that its board stands out. Call it as the level is built, before
     * `compile` and the first picture. It holds until the next call.
     * @param {import('./place.js').Place|null} [place] none: as without
     */
    setPlace(place) {
      places.set(place);
    },
    /**
     * "Extra clear", the setting a grown-up may turn on: a thicker line round the figures (on Battery saver too)
     * and surroundings that step far back. Takes hold at once, on the place that is set.
     * @param {boolean} on
     */
    setExtraClear(on) {
      extraClear = Boolean(on);
      places.setExtraClear(extraClear);
      ink.actor.visible = table[auto.preset].actorInk || fresh || extraClear;
      renderer.shadowMap.needsUpdate = true;
    },
    /** @param {import('three').ColorRepresentation} color */
    setBackground(color) {
      scene.background = new Color(color);
    },
    /**
     * Makes the programs of everything under `part`, hidden things too, so that none is made in the middle of play.
     * Resolves when they are linked, where the browser can tell without waiting; elsewhere call it behind the start
     * screen. The programs of the shadow map are made at a draw (`warm`).
     * @param {import('three').Object3D} [part] in the scene
     * @returns {Promise<unknown>}
     */
    compile(part = scene) {
      // Without the extension Three.js cannot ask without waiting, and says so in the console.
      if (renderer.extensions.has('KHR_parallel_shader_compile')) return renderer.compileAsync(part, camera, scene);
      renderer.compile(part, camera, scene);
      return Promise.resolve();
    },
    /** Behind the start screen only: what it draws is not seen. @param {object} part in the scene */
    warm(part) {
      warmDraw(renderer, scene, camera, part);
    },
    render(lively = true) {
      const now = window.performance.now();
      // While a change waits, pictures still show the old one: they are not judged.
      const change = auto.frame(now, lively && !waiting);
      waiting ||= change === 'rest';
      if (change === 'now' || (waiting && !lively)) apply();
      if (lively || shadows.due(now)) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose: () => renderer.dispose(),
    close: () => close(renderer),
  };
}
