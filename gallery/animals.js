/** The animals to pick from (src/creatures/animals.js): their poses, what they wear, their size and how to take them. */
import { Color, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { createAnimals } from '../src/creatures/animals.js';
import { gait, hedgehog } from '../src/creatures/animals/hedgehog.js';
import { bedtimeFace } from '../src/creatures/extras/bedtime-face.js';
import { nightcap } from '../src/creatures/extras/nightcap.js';

const ANIMALS = { hedgehog: { kind: hedgehog, gait } };
/** Poses that move on their own while shown: how far along they are goes round and round. */
const MOVING = new Set(['go', 'leap', 'turn', 'ball', 'climb', 'cheer', 'curl']);
const HOWS = ['stand', 'go', 'turn', 'leap', 'cheer', 'sleep', 'wake', 'gather', 'peek', 'curl', 'ball', 'climb', 'nest'];
const EXTRAS = { bedtimeFace, nightcap };

const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const input = (id) => /** @type {HTMLInputElement} */ (el(id));

export function animalsDemo() {
  const canvas = /** @type {HTMLCanvasElement} */ (el('animal'));
  const draw = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  draw.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new Scene();
  scene.background = new Color('#eaf4f4');
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(-5, 8, 7);
  scene.add(sun, new HemisphereLight(0xffffff, 0x88aa99, 1.4));
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0.9, 1.3, 2.3);
  camera.lookAt(0, 0.25, 0);

  const quality = /** @type {HTMLSelectElement} */ (el('animal-quality'));
  const worn = input('animal-worn');
  let how = 'stand';
  let turn = 0.4;
  let animals = null;
  let since = 0;

  function make() {
    if (animals) {
      scene.remove(animals.object);
      animals.dispose();
    }
    const preset = /** @type {'high'|'balanced'|'saver'} */ (quality.value);
    const extras = worn.checked ? Object.values(EXTRAS).map((extra) => extra()) : [];
    animals = createAnimals([{ kind: hedgehog, extras }], { preset });
    scene.add(animals.object);
    // The group and its mesh are both called 'animals', as in the game they came from.
    const mesh = /** @type {any} */ (animals.object.children.find((child) => child.name === 'animals'));
    el('animal-size').textContent = `${mesh.geometry.index.count / 3} triangles, and its ink line`;
    el('animal-import').textContent = [
      "import { createAnimals } from 'pips-engine/creatures/animals.js';",
      "import { hedgehog } from 'pips-engine/creatures/animals/hedgehog.js';",
      ...(worn.checked ? ["import { bedtimeFace } from 'pips-engine/creatures/extras/bedtime-face.js';",
        "import { nightcap } from 'pips-engine/creatures/extras/nightcap.js';"] : []),
      '',
      `const animals = createAnimals([{ kind: hedgehog${worn.checked ? ', extras: [bedtimeFace(), nightcap()]' : ''} }], { preset });`,
    ].join('\n');
  }

  function choose(name) {
    how = name;
    since = 0;
    for (const button of el('animal-hows').children) button.setAttribute('aria-pressed', String(button.textContent === name));
  }
  for (const name of HOWS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => choose(name));
    el('animal-hows').append(button);
  }
  quality.addEventListener('change', make);
  worn.addEventListener('change', make);
  input('animal-grey').addEventListener('change', () => {
    canvas.style.filter = input('animal-grey').checked ? 'grayscale(1)' : '';
  });
  input('animal-calm').checked = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let from = null;
  canvas.addEventListener('pointerdown', (event) => {
    from = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (from === null) return;
    turn += (event.clientX - from) / 100;
    from = event.clientX;
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { from = null; });

  const fit = () => {
    draw.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', fit);
  fit();
  make();
  choose(how);

  const { gait: its } = ANIMALS.hedgehog;
  let last = performance.now();
  let far = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const calm = input('animal-calm').checked;
    since += dt;
    if (how === 'go' || how === 'ball' || how === 'climb') far += dt * its.speed * 0.4;
    // Once through and a rest, again and again; the other poses are held.
    const k = MOVING.has(how) && how !== 'go' ? Math.min(1, (since % 2.2) / 1.4) : 1;
    animals.set(0, { x: 0, y: 0, z: 0, turn, how, k, far });
    animals.update(dt, calm);
    draw.render(scene, camera);
    window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}
