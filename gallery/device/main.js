/**
 * The test page for real devices: two buttons, about a minute of drawing each, then
 * a short text to send back. Nothing is sent or kept by the page itself.
 */
import { ACESFilmicToneMapping, PCFShadowMap, WebGLRenderer } from 'three';
import { installToonShading, plainMaterial } from '../../src/look/materials.js';
import pack from '../../package.json';
import { WORDS } from './messages.js';
import { costs, intervals, Stopped } from './measure.js';
import { chipFacts, shadowFilter } from './probe.js';
import { deviceName, reportSecond, reportText, stats } from './report.js';
import { createStage } from './scenes.js';
import { createExtras, SECOND } from './second.js';
import { material, SETUPS } from './setups.js';

/** Milliseconds per measurement, in each of the two rounds. */
const ROUND_MS = 1500;
const REAL_MS = 3000;
/** Pictures drawn for each picture of the screen in the second test, without waiting for them. One once more at the end: did the device have to wake up first? */
const PILES = [1, 2, 3, 4, 6];
const PILE_MS = 1000;

const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const show = (id, on) => { el(id).hidden = !on; };
const now = () => window.performance.now();

/** The sharpness the games draw at (their quality.js): old iPads at most 1.5 per CSS pixel. */
function ratioFor(quality, width, height) {
  const ua = window.navigator.userAgent;
  const version = /(?:OS |Version\/)(\d+)/.exec(ua);
  const apple = /iPhone|iPad|Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1;
  const old = Math.min(window.screen.width, window.screen.height) <= 320 || (apple && version && Number(version[1]) <= 15);
  const [sharpest, pixels] = quality === 'saver' ? [1, 800_000] : quality === 'high' ? [2, Infinity] : [old ? 1.5 : 2, 1_200_000];
  const wanted = Math.min(window.devicePixelRatio || 1, sharpest);
  return Math.max(0.65, Math.min(wanted, Math.sqrt(pixels / Math.max(1, width * height))));
}

/**
 * What a test draws with.
 * @typedef {{ state: { stopped: boolean, why: string }, renderer: WebGLRenderer, gl: WebGL2RenderingContext,
 *   stage: ReturnType<typeof createStage>, wait: () => void, size: (quality?: string, scale?: number) => void }} Desk
 */

/** @param {number} steps @returns {() => void} call it at each step */
function counter(steps) {
  let step = 0;
  return () => {
    step += 1;
    el('progress').textContent = WORDS.running(step, steps);
  };
}

const timed = (work) => {
  const before = now();
  work();
  return now() - before;
};

/** Forwards, then backwards, so that a device that warms up favours none. */
async function twice(state, setups, progress, take, picture) {
  /** @type {Record<string, number[]>[]} */
  const rounds = [{}, {}];
  for (let round = 0; round < 2; round++) {
    for (const setup of round ? [...setups].reverse() : setups) {
      progress();
      take(setup);
      rounds[round][setup.id] = await costs(state, ROUND_MS, picture);
    }
  }
  /** @type {Record<string, number[]>} */
  const cost = {};
  for (const { id } of setups) cost[id] = [...rounds[0][id], ...rounds[1][id]];
  return { cost, drift: stats(rounds[1].busy).median / stats(rounds[0].busy).median };
}

/** What both results say about the device. */
function about({ gl }, hz) {
  const facts = chipFacts(gl);
  return {
    version: pack.version,
    date: new Date().toISOString().slice(0, 10),
    device: deviceName(window.navigator.userAgent, window.navigator.maxTouchPoints),
    gpu: facts.gpu,
    parallel: facts.parallel,
    screen: [window.screen.width, window.screen.height, window.devicePixelRatio || 1],
    hz: Math.round(1000 / hz),
  };
}

/** Shadow, sharpness, quality and water. @param {Desk} desk */
async function firstTest(desk) {
  const { state, renderer, stage, gl, wait, size } = desk;
  const fresh = now() % 1e6 | 0;
  const materials = new Map();
  for (const setup of SETUPS) materials.set(setup.id, material(setup, setup.id === 'busy' ? fresh + 1 : 0));
  const take = (setup) => {
    size(setup.quality, setup.scale);
    stage.set(setup.show, materials.get(setup.id) ?? materials.get('busy'),
      setup.shadow !== 'off' && setup.quality !== 'saver', setup.quality);
  };
  const draw = () => {
    stage.pip.update(1 / 60);
    renderer.render(stage.scene, stage.camera);
  };
  const picture = () => {
    draw();
    wait();
  };
  const busy = SETUPS.find((setup) => setup.id === 'busy');
  const low = SETUPS.find((setup) => setup.id === 'low');
  const measured = SETUPS.filter((setup) => materials.get(setup.id));
  const progress = counter(measured.length * 2 + 3);

  // The first picture builds every shader; one more shader alone is what a new material costs.
  progress();
  await intervals(state, 500);
  const screen = stats(await intervals(state, 1000));
  take(busy);
  const first = timed(picture);
  for (let i = 0; i < 3; i++) picture();
  const other = material({}, fresh + 2);
  stage.set('busy', other, true);
  const shader = timed(picture);
  other.dispose();

  // As in a game: one picture for each picture of the screen.
  /** @type {Record<string, number[]>} */
  const real = {};
  for (const { id, setup } of [{ id: 'basis', setup: busy }, { id: 'saver', setup: low }]) {
    progress();
    take(setup);
    picture();
    real[id] = await intervals(state, REAL_MS, draw);
  }
  take(busy);
  const drawn = [gl.drawingBufferWidth, gl.drawingBufferHeight];
  const { cost, drift } = await twice(state, measured, progress, take, picture);
  for (const setup of SETUPS) cost[setup.id] ??= [];
  for (const made of materials.values()) made?.dispose();
  return reportText({ ...about(desk, screen.median), drawn, filter: shadowFilter(), first, shader, drift, real, cost });
}

/** What the first one left open (second.js). @param {Desk} desk */
async function secondTest(desk) {
  const { state, renderer, stage, gl, wait, size } = desk;
  const extras = createExtras(stage);
  try {
    const take = (setup) => {
      stage.set(setup.show, plainMaterial, setup.shadow !== 'off');
      extras.show(setup.extra);
      renderer.shadowMap.autoUpdate = true;
      picture();
      renderer.shadowMap.autoUpdate = !setup.still;
    };
    const draw = () => {
      stage.pip.update(1 / 60);
      extras.update(1 / 60);
      renderer.render(stage.scene, stage.camera);
    };
    function picture() {
      draw();
      wait();
    }
    const busy = SECOND.find((setup) => setup.id === 'busy');
    size();
    extras.keep(renderer);
    const measured = SECOND.filter((setup) => setup.extra !== 'kept' || extras.kept);
    const progress = counter(measured.length * 2 + PILES.length + 2);
    progress();
    await intervals(state, 500);
    const screen = stats(await intervals(state, 1000));

    // Nobody waits here: the chip works on one picture while the next one is prepared, as in a game.
    take(busy);
    const work = [];
    const piles = [];
    for (const pile of [...PILES, 1]) {
      progress();
      const times = await intervals(state, PILE_MS, () => {
        // Our own share only where the chip keeps up: behind a queue it would be waiting too.
        for (let i = 0; i < pile; i++) (pile === 1 ? work : []).push(timed(draw));
      });
      // The mean: with a queue the times go long, short, long, and the middle one says nothing.
      piles.push(times.reduce((sum, time) => sum + time, 0) / times.length);
    }
    // Another sharpness means other memory for the picture: how long is that felt?
    const turns = [];
    for (let i = 0; i < 6; i++) {
      size(undefined, i % 2 ? 1 : 0.89);
      turns.push(timed(picture) - timed(picture));
      await intervals(state, 50);
    }
    size();
    const drawn = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const { cost, drift } = await twice(state, measured, progress, take, picture);
    for (const { id } of SECOND) cost[id] ??= [];
    return reportSecond({
      ...about(desk, screen.median), drawn, work: stats(work), piles: PILES.map((pile, i) => [pile, piles[i]]), again: piles[PILES.length], turn: stats(turns).median, drift, cost,
    });
  } finally {
    extras.dispose();
  }
}

async function run(state, test) {
  installToonShading();
  const canvas = document.createElement('canvas');
  canvas.className = 'stage';
  document.body.append(canvas);
  canvas.addEventListener('webglcontextlost', () => {
    state.stopped = true;
    state.why = WORDS.lost;
  });
  let renderer;
  let stage;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (error) {
    canvas.remove();
    state.why = WORDS.noWebgl;
    throw error;
  }
  try {
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    stage = createStage();
    const width = window.innerWidth;
    const height = window.innerHeight;
    stage.frame(width, height);
    const gl = /** @type {WebGL2RenderingContext} */ (renderer.getContext());
    const pixel = new Uint8Array(4);
    return await test({
      state,
      renderer,
      gl,
      stage,
      wait: () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel),
      size(quality, scale = 1) {
        renderer.setPixelRatio(ratioFor(quality, width, height) * scale);
        renderer.setSize(width, height, false);
      },
    });
  } finally {
    stage?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
}

/** Keeps the screen on where the browser can (iOS 16.4 and later). */
async function keepAwake() {
  try {
    return await /** @type {any} */ (window.navigator).wakeLock?.request('screen');
  } catch {
    return null;
  }
}

let running = false;

/** @param {typeof firstTest} test */
async function start(test) {
  if (running) return;
  running = true;
  show('intro', false);
  show('result', false);
  show('working', true);
  el('problem').textContent = '';
  const state = { stopped: false, why: '' };
  const hidden = () => {
    if (!document.hidden) return;
    state.stopped = true;
    state.why ||= WORDS.stopped;
  };
  document.addEventListener('visibilitychange', hidden);
  const lock = await keepAwake();
  try {
    const text = await run(state, test);
    el('text').textContent = text;
    el('copied').textContent = '';
    show('result', true);
  } catch (error) {
    if (!(error instanceof Stopped)) console.error(error);
    el('problem').textContent = state.why || WORDS.failed(String(error?.message ?? error));
    show('intro', true);
  } finally {
    document.removeEventListener('visibilitychange', hidden);
    lock?.release().catch(() => {});
    show('working', false);
    running = false;
  }
}

/** For a browser without navigator.clipboard, such as on a page without https. */
function copyByHand(text) {
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  document.body.append(box);
  box.setSelectionRange(0, text.length);
  box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}

async function copy() {
  const text = el('text').textContent ?? '';
  let done = false;
  try {
    await window.navigator.clipboard.writeText(text);
    done = true;
  } catch {
    done = copyByHand(text);
  }
  el('copied').textContent = done ? WORDS.copied : WORDS.notCopied;
}

el('start').addEventListener('click', () => start(firstTest));
el('second').addEventListener('click', () => start(secondTest));
el('again').addEventListener('click', () => {
  show('result', false);
  show('intro', true);
});
el('copy').addEventListener('click', copy);
if (typeof window.navigator.share === 'function') {
  show('share', true);
  el('share').addEventListener('click', () => {
    window.navigator.share({ text: el('text').textContent ?? '' }).catch(() => {});
  });
}
