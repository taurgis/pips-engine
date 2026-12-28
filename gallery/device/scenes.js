/**
 * What is drawn: a floor under the whole screen with shadows, Pip, a crowd of
 * toys with their ink line, and a pond. About as much as a level of a game has.
 * The light is that of the games.
 */
import { DirectionalLight, Group, HemisphereLight, Mesh, PerspectiveCamera, PlaneGeometry, Scene, Color } from 'three';
import { createAnimals } from '../../src/creatures/animals.js';
import { hedgehog } from '../../src/creatures/animals/hedgehog.js';
import hedgehogSkin from '../../src/creatures/animals/hedgehog-skin.js';
import { skinned } from '../../src/creatures/skin.js';
import { createPip } from '../../src/fox/Pip.js';
import { blob, box, cyl, DETAIL, merge, paint, ring, soft } from '../../src/look/geo.js';
import { actorInk, plainMaterial } from '../../src/look/materials.js';
import { mirrorMaterial } from './setups.js';

const TOY_COLOURS = ['#e8604c', '#f2b134', '#5aa9e6', '#7bc47f', '#b98ad8', '#f08a5d'];
const COLUMNS = 4;
const ROWS = 3;

/** A toy of a few thousand triangles. */
function toy(colour) {
  const d = DETAIL.balanced;
  return merge([
    box({ c: [0, 0.34, 0], size: [0.8, 0.45, 0.6], radius: 0.16, detail: d }, soft(colour)),
    blob({ c: [0.12, 0.72, 0], r: [0.3, 0.28, 0.28], seg: [18, 12] }, soft('#fff1d6')),
    blob({ c: [0.02, 0.8, 0.25], r: [0.05, 0.06, 0.04], seg: d.small }, '#173f45'),
    blob({ c: [0.27, 0.8, 0.25], r: [0.05, 0.06, 0.04], seg: d.small }, '#173f45'),
    cyl({ c: [-0.28, 0.14, 0.32], r: 0.15, len: 0.12, axis: 'z', sides: 14 }, soft('#44586b')),
    cyl({ c: [0.28, 0.14, 0.32], r: 0.15, len: 0.12, axis: 'z', sides: 14 }, soft('#44586b')),
    cyl({ c: [-0.28, 0.14, -0.32], r: 0.15, len: 0.12, axis: 'z', sides: 14 }, soft('#44586b')),
    cyl({ c: [0.28, 0.14, -0.32], r: 0.15, len: 0.12, axis: 'z', sides: 14 }, soft('#44586b')),
    ring({ c: [-0.42, 0.62, 0], radius: 0.16, tube: 0.05, seg: [8, 18] }, soft('#f2b134')),
  ]);
}

/** A flat piece of floor in one colour with darker and lighter patches. */
function floorGeometry(width, depth, colour) {
  const base = new Color(colour);
  const geometry = new PlaneGeometry(width, depth, 40, 40);
  geometry.rotateX(-Math.PI / 2);
  geometry.deleteAttribute('uv');
  return paint(geometry, (x, _y, z, _nx, _ny, _nz, out) => {
    out.copy(base).multiplyScalar(1 + 0.08 * Math.sin(x * 2.1) * Math.sin(z * 1.7));
  });
}

/** Four of an animal, two by two and close by. */
function four(kind) {
  const animals = createAnimals(Array.from({ length: 4 }, () => ({ kind, size: 2.4 })));
  for (let id = 0; id < 4; id += 1) {
    animals.set(id, {
      x: (id % 2) * 1.6 - 0.8, y: 0, z: id < 2 ? 1.6 : 3.8, turn: id % 2 ? -0.4 : 0.4, how: 'stand', k: 0,
    });
  }
  animals.update(0.02, true);
  return animals;
}

export function createStage() {
  const scene = new Scene();
  const background = new Color('#cfe8ee');
  scene.background = background;
  const sun = new DirectionalLight('#fff0d2', 2.35);
  sun.position.set(-5, 12, 7);
  sun.target.position.set(0, 0, 0);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -7, near: 2, far: 32 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  const fill = new DirectionalLight('#b9e8ff', 0.45);
  fill.position.set(8, 6, -10);
  const sky = new HemisphereLight('#fff7df', '#7d70a8', 1.55);
  scene.add(sky, sun, sun.target, fill);

  const camera = new PerspectiveCamera(30, 1, 1, 100);
  /** Meshes whose material changes from measurement to measurement. */
  const skins = [];

  const ground = new Mesh(floorGeometry(60, 60, '#a8cf8a'), plainMaterial);
  ground.receiveShadow = true;
  skins.push(ground);
  scene.add(ground);

  const pip = createPip({ preset: 'balanced' });
  /** Where he stands in a busy picture. */
  const stand = () => {
    pip.group.position.set(-0.2, 0, 2.6);
    pip.group.rotation.x = 0;
    pip.group.scale.setScalar(1);
    pip.setCalm(false);
    pip.setPose('wave');
  };
  stand();
  // His skin has two materials: the plain one, and the one that paints his face.
  let skin = /** @type {Mesh|null} */ (null);
  pip.group.traverse((part) => {
    if (part instanceof Mesh && Array.isArray(part.material)) skin = part;
  });
  const [, face] = /** @type {import('three').Material[]} */ (/** @type {Mesh} */ (/** @type {unknown} */ (skin)).material);
  scene.add(pip.group);

  const toys = new Group();
  const mirrors = new Group();
  const mirrored = mirrorMaterial();
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const geometry = toy(TOY_COLOURS[(row * COLUMNS + column) % TOY_COLOURS.length]);
      const mesh = new Mesh(geometry, plainMaterial);
      mesh.position.set((column - (COLUMNS - 1) / 2) * 1.25, 0, (row - ROWS + 1) * 1.5 + 0.6);
      mesh.rotation.y = (row + column) * 0.7;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.add(new Mesh(geometry, actorInk));
      skins.push(mesh);
      toys.add(mesh);
      // Every toy stands at the water in this trial, so that the cost is the most it can be.
      const copy = new Mesh(geometry, mirrored);
      copy.position.copy(mesh.position);
      copy.rotation.copy(mesh.rotation);
      copy.scale.y = -1;
      copy.renderOrder = -1;
      mirrors.add(copy);
    }
  }
  scene.add(toys, mirrors);

  const herds = { stacked: four(hedgehog), skinned: four(skinned(hedgehog, hedgehogSkin)) };
  for (const herd of Object.values(herds)) scene.add(herd.object);

  const water = new Mesh(floorGeometry(7, 7, '#4c9fc4'), plainMaterial);
  water.position.y = 0.01;
  water.renderOrder = -2;
  water.receiveShadow = true;
  skins.push(water);
  scene.add(water);

  return {
    scene,
    camera,
    sun,
    pip,
    /** Pip so close that his head fills much of the picture, with his painted face or with a plain one. */
    near(painted) {
      // Leaning back, so that the camera above looks him in the face.
      pip.group.position.set(0, 0, 5.6);
      pip.group.rotation.x = -0.6;
      pip.group.scale.setScalar(3);
      // Calm and at rest: the two measurements show the same picture, his face to the front.
      pip.setCalm(true);
      pip.setPose(null);
      if (skin && !painted) skin.material = [plainMaterial, plainMaterial];
    },
    ground,
    toys,
    /** The same view on a tall and on a wide screen. */
    frame(width, height) {
      const aspect = width / height;
      camera.aspect = aspect;
      const far = aspect < 1 ? 11 / Math.max(0.55, aspect) : 11;
      camera.position.set(0, far * 0.75, far * 0.75);
      camera.lookAt(0, 0.2, 0);
      camera.updateProjectionMatrix();
    },
    /** Puts `material` on everything that has the toon material, and shows what `show` asks. */
    set(show, material, shadows, detail) {
      for (const mesh of skins) mesh.material = material;
      if (skin) skin.material = [material, face];
      stand();
      const busy = show === 'busy' || show === 'water' || show === 'mirror';
      scene.background = background;
      ground.visible = show !== 'empty';
      pip.group.visible = busy || show === 'pip';
      toys.visible = busy;
      water.visible = show === 'water' || show === 'mirror';
      for (const [name, herd] of Object.entries(herds)) herd.object.visible = show === name;
      mirrors.visible = show === 'mirror';
      sun.castShadow = shadows;
      fill.visible = detail !== 'saver';
      sky.intensity = fill.visible ? 1.55 : 1.75;
      const size = detail === 'high' ? 2048 : 1024;
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      actorInk.visible = detail !== 'saver';
    },
    dispose() {
      pip.dispose();
      for (const herd of Object.values(herds)) {
        scene.remove(herd.object);
        herd.dispose();
      }
      scene.traverse((part) => {
        if (part instanceof Mesh) part.geometry.dispose();
      });
    },
  };
}
