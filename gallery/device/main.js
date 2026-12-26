/**
 * The test page for real devices: one button, about a minute of drawing, then a
 * short text to send back. Nothing is sent or kept by the page itself.
 */
import { ACESFilmicToneMapping, PCFShadowMap, WebGLRenderer } from 'three';
import { installToonShading } from '../../src/look/materials.js';
import pack from '../../package.json';
import { WORDS } from './messages.js';
import { costs, intervals, Stopped } from './measure.js';
import { chipFacts, shadowFilter } from './probe.js';
import { deviceName, reportText, stats } from './report.js';
import { createStage } from './scenes.js';
import { material, SETUPS } from './setups.js';

/** Milliseconds per measurement, in each of the two rounds. */
const ROUND_MS = 1500;
const REAL_MS = 3000;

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

async function run(state) {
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
    const gl = renderer.getContext();
    const pixel = new Uint8Array(4);
    const fresh = now() % 1e6 | 0;
    const materials = new Map();
    for (const setup of SETUPS) materials.set(setup.id, material(setup, setup.id === 'busy' ? fresh + 1 : 0));

    const take = (setup) => {
      const quality = setup.quality;
      renderer.setPixelRatio(ratioFor(quality, width, height) * (setup.scale ?? 1));
      renderer.setSize(width, height, false);
      stage.set(setup.show, materials.get(setup.id) ?? materials.get('busy'),
        setup.shadow !== 'off' && quality !== 'saver', quality);
    };
    const picture = () => {
      stage.pip.update(1 / 60);
      renderer.render(stage.scene, stage.camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    };
    const timed = () => {
      const before = now();
      picture();
      return now() - before;
    };

    const busy = SETUPS.find((setup) => setup.id === 'busy');
    const low = SETUPS.find((setup) => setup.id === 'low');
    const measured = SETUPS.filter((setup) => materials.get(setup.id));
    const steps = measured.length * 2 + 3;
    let step = 0;
    const progress = () => {
      step += 1;
      el('progress').textContent = WORDS.running(step, steps);
    };

    // The first picture builds every shader; one more shader alone is what a new material costs.
    progress();
    await intervals(state, 500);
    const screen = stats(await intervals(state, 1000));
    take(busy);
    const first = timed();
    for (let i = 0; i < 3; i++) picture();
    const other = material({}, fresh + 2);
    stage.set('busy', other, true);
    const shader = timed();
    other.dispose();

    // As in a game: one picture for each picture of the screen.
    /** @type {Record<string, number[]>} */
    const real = {};
    for (const { id, setup } of [{ id: 'basis', setup: busy }, { id: 'saver', setup: low }]) {
      progress();
      take(setup);
      picture();
      real[id] = await intervals(state, REAL_MS, () => {
        stage.pip.update(1 / 60);
        renderer.render(stage.scene, stage.camera);
      });
    }
    take(busy);
    const drawn = [canvas.width, canvas.height];

    // Forwards, then backwards, so that a device that warms up favours none.
    /** @type {Record<string, number[]>[]} */
    const rounds = [{}, {}];
    for (let round = 0; round < 2; round++) {
      for (const setup of round ? [...measured].reverse() : measured) {
        progress();
        take(setup);
        rounds[round][setup.id] = await costs(state, ROUND_MS, picture);
      }
    }
    /** @type {Record<string, number[]>} */
    const cost = {};
    for (const setup of SETUPS) cost[setup.id] = [...(rounds[0][setup.id] ?? []), ...(rounds[1][setup.id] ?? [])];

    const facts = chipFacts(gl);
    for (const made of materials.values()) made?.dispose();
    return reportText({
      version: pack.version,
      date: new Date().toISOString().slice(0, 10),
      device: deviceName(window.navigator.userAgent, window.navigator.maxTouchPoints),
      gpu: facts.gpu,
      screen: [window.screen.width, window.screen.height, window.devicePixelRatio || 1],
      drawn,
      hz: Math.round(1000 / screen.median),
      filter: shadowFilter(),
      parallel: facts.parallel,
      first,
      shader,
      drift: stats(rounds[1].busy).median / stats(rounds[0].busy).median,
      real,
      cost,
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

async function start() {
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
    const text = await run(state);
    el('text').textContent = text;
    el('copied').textContent = '';
    show('result', true);
  } catch (error) {
    if (!(error instanceof Stopped)) console.error(error);
    el('problem').textContent = state.why || WORDS.failed(String(error?.message ?? error));
    show('intro', true);
    el('start').textContent = WORDS.again;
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

el('start').addEventListener('click', start);
el('again').addEventListener('click', start);
el('copy').addEventListener('click', copy);
if (typeof window.navigator.share === 'function') {
  show('share', true);
  el('share').addEventListener('click', () => {
    window.navigator.share({ text: el('text').textContent ?? '' }).catch(() => {});
  });
}
