/**
 * What `compare` draws, copied into the checkout that is measured: Pip in every
 * pose, at every quality, at four moments of each. A package that moves something
 * else into the engine adds its pictures here.
 */
import { Color, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';

const QUALITIES = ['high', 'balanced', 'saver'];
const POSES = ['idle', 'cheer', 'point', 'wave', 'think', 'oops', 'tired', 'shake', 'lean', 'heave'];
const SIZE = 300;

function pip({ createPip, materials }) {
  materials.installToonShading();
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(SIZE, SIZE);
  document.body.append(renderer.domElement);
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(2.2, 2.4, 6);
  camera.lookAt(0, 0.9, 0);
  const pictures = {};
  for (const preset of QUALITIES) {
    for (const pose of POSES) {
      const scene = new Scene();
      scene.background = new Color('#fff');
      const sun = new DirectionalLight(0xffffff, 2);
      sun.position.set(-5, 8, 7);
      scene.add(sun, new HemisphereLight(0xffffff, 0x88aa99, 1.4));
      const figure = createPip({ preset, seed: 7 });
      scene.add(figure.group);
      figure.setPose(pose === 'idle' ? null : pose);
      for (let i = 0; i < 140; i++) {
        figure.update(1 / 60);
        if (i % 35 === 34) {
          renderer.render(scene, camera);
          pictures[`${preset} ${pose} ${i + 1}`] = renderer.domElement.toDataURL();
        }
      }
      figure.dispose();
    }
  }
  return pictures;
}

export function probe(modules) {
  try {
    window.pictures = pip(modules);
  } catch (error) {
    console.error(error);
    window.failed = true;
  }
}
