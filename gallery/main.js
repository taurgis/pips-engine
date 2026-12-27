/** The gallery: Pip in every mood, live and side by side. */
import { Color, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { createPip } from '../src/fox/Pip.js';
import { POSES } from '../src/fox/gestures.js';
import { installToonShading } from '../src/look/materials.js';
import { pipFace } from '../src/ui/pip-face/pip-face.js';
import { animalsDemo } from './animals.js';
import { boardDemo } from './board.js';
import pack from '../package.json';

/** The poses, under the names a game asks for them by. */
const MOODS = Object.keys(POSES).map((pose) => (pose === 'jump' ? 'cheer' : pose));

const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

function stage() {
  const scene = new Scene();
  scene.background = new Color('#eaf4f4');
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(-5, 8, 7);
  scene.add(sun, new HemisphereLight(0xffffff, 0x88aa99, 1.4));
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(2.2, 2.4, 6);
  camera.lookAt(0, 0.9, 0);
  return { scene, camera };
}

function renderer(canvas, width, height) {
  const made = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  made.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  made.setSize(width, height, false);
  return made;
}

/** A still of every mood, drawn once on a canvas of its own that is thrown away. */
function sheet() {
  const canvas = document.createElement('canvas');
  const draw = renderer(canvas, 140, 140);
  const { scene, camera } = stage();
  // Closer than the live view: a still is small.
  camera.fov = 23;
  camera.updateProjectionMatrix();
  el('sheet').textContent = '';
  for (const mood of MOODS) {
    const pip = createPip({ preset: 'balanced' });
    scene.add(pip.group);
    pip.setPose(mood === 'idle' ? null : mood);
    // Long enough for every pose to be taken, short enough that a short one has not ended.
    for (let i = 0; i < 70; i++) pip.update(1 / 60);
    draw.render(scene, camera);
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.src = canvas.toDataURL();
    image.alt = `Pip: ${mood}`;
    const caption = document.createElement('figcaption');
    caption.textContent = mood;
    figure.append(image, caption);
    el('sheet').append(figure);
    scene.remove(pip.group);
    pip.dispose();
  }
  draw.dispose();
  draw.forceContextLoss();
}

function live() {
  const canvas = /** @type {HTMLCanvasElement} */ (el('live'));
  const draw = renderer(canvas, canvas.clientWidth, canvas.clientHeight);
  const { scene, camera } = stage();
  const quality = /** @type {HTMLSelectElement} */ (el('quality'));
  const calm = /** @type {HTMLInputElement} */ (el('calm'));
  calm.checked = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let turn = 0;
  let mood = 'idle';
  let pip;

  const take = () => {
    pip.setPose(mood === 'idle' ? null : mood);
    for (const button of el('moods').children) button.setAttribute('aria-pressed', String(button.textContent === mood));
  };
  const make = () => {
    if (pip) {
      scene.remove(pip.group);
      pip.dispose();
    }
    pip = createPip({ preset: /** @type {import('../src/look/types.js').QualityPreset} */ (quality.value) });
    pip.setCalm(calm.checked);
    pip.group.rotation.y = turn;
    scene.add(pip.group);
    take();
  };
  for (const name of MOODS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => {
      mood = name;
      take();
    });
    el('moods').append(button);
  }
  quality.addEventListener('change', make);
  calm.addEventListener('change', () => pip.setCalm(calm.checked));
  let from = null;
  let went = 0;
  canvas.addEventListener('pointerdown', (event) => {
    from = event.clientX;
    went = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (from === null) return;
    went += Math.abs(event.clientX - from);
    turn += (event.clientX - from) / 100;
    from = event.clientX;
    pip.group.rotation.y = turn;
  });
  // A tap that turns him no further than a finger trembles is meant for him.
  canvas.addEventListener('pointerup', () => { if (from !== null && went < 8) pip.poke(true); });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { from = null; });
  make();

  const fit = () => {
    draw.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', fit);
  fit();
  let last = performance.now();
  const frame = (now) => {
    pip.update(Math.min(0.05, (now - last) / 1000));
    last = now;
    draw.render(scene, camera);
    window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}

el('version').textContent = `v${pack.version}`;
for (const size of [96, 48, 24]) {
  const face = pipFace();
  face.setAttribute('height', String(size));
  el('flat').append(face);
}
boardDemo();
try {
  installToonShading();
  sheet();
  live();
  animalsDemo();
} catch (error) {
  console.error(error);
  el('status').textContent = 'This browser cannot draw the figures (no WebGL).';
}
