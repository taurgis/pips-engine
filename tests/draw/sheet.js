/**
 * The page of the drawing test: draws every cell of specimens.js and says of
 * each, in numbers, what is on it. `?break=shader` and `?break=figures` break
 * the picture on purpose, to see that the test notices (run.mjs).
 */
import {
  ACESFilmicToneMapping, Color, DirectionalLight, HemisphereLight, Mesh, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, Scene, ShaderChunk, WebGLRenderer,
} from 'three';
import { paintAll } from '../../src/look/geo.js';
import { splitByKind } from '../../src/look/kinds.js';
import { actorInk, installFreshShade, installToonShading, plainMaterial, sceneInk } from '../../src/look/materials.js';
import { createPlaces } from '../../src/look/place.js';
import { installSoftShadow } from '../../src/look/shadow.js';
import { watchShaders } from '../../src/look/watch-shaders.js';
import { compileCheck } from './compile-check.js';
import { faceTwin } from './face-twin.js';
import { cells, freshCells } from './specimens.js';

/** Pixels of a cell, and the blocks across it of the coarse picture that is compared (10 x 10 pixels each). */
const SIZE = 160;
const BLOCKS = 16;
/** A colour nothing in a game has, so that what is drawn can be told from what is not. */
const BACK = [255, 0, 255];
const INK = [46, 90, 95];

const near = (pixels, i, colour, by) => Math.abs(pixels[i] - colour[0]) <= by
  && Math.abs(pixels[i + 1] - colour[1]) <= by && Math.abs(pixels[i + 2] - colour[2]) <= by;
const light = (pixels, i) => pixels[i] + pixels[i + 1] + pixels[i + 2];

/**
 * How much of the cell is covered, how many pixels are ink, how what is covered
 * spreads from dark to light (the light in three steps and the finishes show
 * there), and the mean colour of each block, packed in base64.
 */
function describe(pixels) {
  let covered = 0;
  let ink = 0;
  const tones = new Array(8).fill(0);
  const block = SIZE / BLOCKS;
  const grid = new Array(BLOCKS * BLOCKS * 3).fill(0);
  for (let i = 0; i < pixels.length; i += 4) {
    const p = i / 4;
    const at = (Math.floor(p / SIZE / block) * BLOCKS + Math.floor((p % SIZE) / block)) * 3;
    for (let c = 0; c < 3; c++) grid[at + c] += pixels[i + c];
    if (!near(pixels, i, BACK, 30)) {
      covered++;
      tones[Math.min(7, Math.floor(light(pixels, i) / 96))]++;
    }
    if (near(pixels, i, INK, 12)) ink++;
  }
  return {
    cover: Math.round((covered / (SIZE * SIZE)) * 1000) / 1000,
    ink,
    tones: tones.map((n) => Math.round((n / Math.max(1, covered)) * 1000) / 1000),
    grid: btoa(String.fromCharCode(...grid.map((sum) => Math.round(sum / (block * block))))),
  };
}

function stage() {
  const scene = new Scene();
  scene.background = new Color(`rgb(${BACK.join(',')})`);
  const sun = new DirectionalLight('#fff0d2', 2.35);
  sun.position.set(-4, 6, 4);
  Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 20 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  scene.add(new HemisphereLight('#fff7df', '#7d70a8', 1.55), sun);
  const camera = new PerspectiveCamera(30, 1, 0.5, 30);
  camera.position.set(1.5, 2.3, 4);
  camera.lookAt(0, 0.65, 0);
  const geometry = new PlaneGeometry(8, 8);
  geometry.rotateX(-Math.PI / 2);
  geometry.deleteAttribute('uv');
  const ground = new Mesh(paintAll(geometry, '#a8cf8a'), plainMaterial);
  ground.receiveShadow = true;
  ground.visible = false;
  scene.add(ground);
  return { scene, camera, sun, ground };
}

/** The faults of `?break=figures`, each in a cell of its own, so that each must be named. */
const FAULTS = {
  'balanced plain': (parts) => { parts[0].visible = false; },
  'balanced instanced': (parts) => { parts.pop(); },
  'balanced pip cheer': (parts, build) => {
    parts.length = 0;
    parts.push(...build('balanced pip idle'));
  },
  'balanced tinted': (parts) => { parts[0].material = plainMaterial; },
};

/** Every program's first link fails, as a sound shader now and then does in Safari. Returns how many did. */
function refuseFirstLinks(gl) {
  const link = gl.linkProgram.bind(gl);
  const refused = new Set();
  gl.linkProgram = (program) => {
    if (refused.has(program)) return link(program);
    refused.add(program);
    // Without one of its two shaders a program cannot link.
    const [, second] = gl.getAttachedShaders(program);
    gl.detachShader(program, second);
    link(program);
    gl.attachShader(program, second);
    return undefined;
  };
  return () => refused.size;
}

/**
 * A renderer and what stands round a cell, as a game's board has them. `fresh`: with
 * the lines in the hue of their figure. Refused shaders go into `refused`.
 */
function bench(broken, refused, fresh) {
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  // As a game's board does: each kind of mesh draws with a twin of its material.
  splitByKind(renderer);
  renderer.setSize(SIZE, SIZE);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const gl = renderer.getContext();
  const say = (program, shaders) => refused.push([...shaders.map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)]
    .join(' ').replace(/\s+/g, ' ').trim().slice(0, 300));
  let linksRefused = () => 0;
  if (broken === 'link') {
    // The engine's own watcher, as in a game: it has to link each program once more.
    linksRefused = refuseFirstLinks(gl);
    watchShaders(renderer, renderer.domElement);
    renderer.domElement.addEventListener('paintfailed', (event) => refused.push(event.detail));
  } else {
    renderer.debug.onShaderError = (context, program, ...shaders) => say(program, shaders);
  }
  document.body.append(renderer.domElement);
  const stood = stage();
  const places = createPlaces({ renderer, scene: stood.scene, camera: stood.camera, ink: { actor: actorInk, scene: sceneInk }, fresh });
  const shoot = () => {
    renderer.render(stood.scene, stood.camera);
    const pixels = new Uint8Array(SIZE * SIZE * 4);
    gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    return pixels;
  };
  return { ...stood, gl, places, shoot, linksRefused: () => linksRefused() };
}

/** Every cell of `list` on one bench, in numbers. */
function drawCells(list, broken, { scene, sun, ground, places, shoot }, out) {
  const build = (name) => list.find((cell) => cell.name === name).build();
  for (const cell of list) {
    const parts = cell.build();
    if (broken === 'figures') FAULTS[cell.name]?.(parts, build);
    const size = cell.quality === 'high' ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    const casts = cell.shadow && !(broken === 'figures' && cell.name === 'balanced boned shadow');
    for (const part of parts) {
      part.traverse((mesh) => {
        mesh.castShadow = cell.shadow && mesh.material !== actorInk;
        mesh.receiveShadow = cell.shadow;
      });
      scene.add(part);
    }
    sun.castShadow = casts;
    places.set(cell.place);
    const found = describe(shoot());
    if (cell.shadow) {
      // How many pixels of the floor the figure's shadow darkens: with the sun casting one, and without.
      ground.visible = true;
      const cast = shoot();
      sun.castShadow = false;
      const bare = shoot();
      ground.visible = false;
      let shade = 0;
      for (let i = 0; i < cast.length; i += 4) if (light(bare, i) - light(cast, i) > 45) shade++;
      found.shade = shade;
    }
    out[cell.name] = found;
    for (const part of parts) scene.remove(part);
  }
  places.set(null);
}

function draw(broken) {
  if (broken === 'shader') {
    // What a newer Three.js does: our light no longer fits, and the shader does not compile.
    installToonShading();
    ShaderChunk.lights_physical_pars_fragment += '\nvoid pipBroken() { RE_Direct_Gone(); }\n';
  }
  installToonShading();
  installSoftShadow();
  const refused = [];
  const out = {};
  const plain = bench(broken, refused, false);
  drawCells(cells(), broken, plain, out);
  const errors = [plain.gl.getError()];
  // For the whole page, so last, and on a renderer that has no program yet.
  installFreshShade();
  const fresh = bench(broken, refused, true);
  drawCells(freshCells(), broken, fresh, out);
  errors.push(fresh.gl.getError());
  return {
    cells: out,
    refused: [...new Set(refused)],
    glError: errors.find(Boolean) ?? 0,
    linksRefused: plain.linksRefused() + fresh.linksRefused(),
  };
}

async function main() {
  const broken = new URLSearchParams(window.location.search).get('break');
  const drawn = draw(broken);
  if (!broken) {
    drawn.compiled = await compileCheck();
    drawn.faceTwin = faceTwin(new WebGLRenderer());
  }
  window.drawn = drawn;
}

main().catch((error) => {
  console.error(error);
  window.failed = true;
});
