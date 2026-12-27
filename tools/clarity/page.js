/**
 * Runs in the page of a game before the game does. Three.js tells the developer
 * tools of every renderer it makes; that is how this gets hold of the board's,
 * without a word from the game. `window.__clarity()` then draws the board whole,
 * without its figures and without Pip, and gives the sums of `sums.js`.
 */
import { measure } from './sums.js';

const boards = new Map();
let turn = 0;
const tools = new EventTarget();
window.__THREE_DEVTOOLS__ = tools;
tools.addEventListener('observe', (event) => {
  const renderer = /** @type {any} */ (event).detail;
  if (!renderer.isWebGLRenderer) return;
  const render = renderer.render;
  renderer.render = function noted(scene, camera) {
    if (camera.isPerspectiveCamera) boards.set(renderer, { scene, camera, at: ++turn });
    return render.call(this, scene, camera);
  };
});

/** The line round a figure: Pip's and the pieces', not the scenery's, which floats higher. */
const isLine = (mesh) => mesh.isMesh && mesh.material?.uniforms?.uFloor?.value < 0.02;

/** Every mesh of a figure: its line, and what hangs beside the line in one group. */
function figuresIn(scene) {
  const figures = new Set();
  scene.traverseVisible((child) => {
    if (!isLine(child)) return;
    figures.add(child);
    if (child.parent === scene) scene.traverse((other) => { if (other.isMesh && other.geometry === child.geometry) figures.add(other); });
    else for (const beside of child.parent.children) if (beside.isMesh) figures.add(beside);
  });
  return [...figures];
}

const isPip = (mesh) => /^pip( |$)/.test(mesh.name) || /^pip$/.test(mesh.parent?.name ?? '');

window.__clarity = () => {
  const [renderer, { scene, camera }] = [...boards]
    .filter(([made]) => made.domElement.getClientRects().length && made.domElement.width > 1)
    .sort((a, b) => b[1].at - a[1].at)
    .find(([, board]) => figuresIn(board.scene).length) ?? [null, {}];
  if (!renderer) throw new Error('no board with figures on the screen');
  const { width, height } = renderer.domElement;
  const paper = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
  const figures = figuresIn(scene);
  const shoot = (hidden) => {
    const was = hidden.map((mesh) => mesh.visible);
    for (const mesh of hidden) mesh.visible = false;
    renderer.render(scene, camera);
    paper.drawImage(renderer.domElement, 0, 0);
    hidden.forEach((mesh, i) => { mesh.visible = was[i]; });
    return paper.getImageData(0, 0, width, height).data;
  };
  renderer.shadowMap.needsUpdate = true;
  // The shadows stay where they are in the pictures that follow.
  const full = shoot([]);
  const bare = shoot(figures.filter((mesh) => !isPip(mesh)));
  const noPip = shoot(figures.filter(isPip));
  renderer.render(scene, camera);
  return { ...measure({ full, bare, noPip, width, height }), figures: figures.length };
};
