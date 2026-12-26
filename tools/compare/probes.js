/**
 * What `compare` draws, copied into the checkout that is measured: Pip in every
 * pose, at every quality, at four moments of each. A Pip that knows the water
 * (`wet`) is drawn under it as well, and with the water on its way. A package that
 * moves something else into the engine adds its pictures here.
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
      const film = (name, frames, every, at = () => {}) => {
        const figure = createPip({ preset, seed: 7 });
        scene.add(figure.group);
        at(figure, 0);
        figure.setPose(pose === 'idle' ? null : pose);
        for (let i = 0; i < frames; i++) {
          at(figure, i + 1);
          figure.update(1 / 60);
          if (i % every === every - 1) {
            renderer.render(scene, camera);
            pictures[`${preset} ${name} ${i + 1}`] = renderer.domElement.toDataURL();
          }
        }
        scene.remove(figure.group);
        figure.dispose();
      };
      film(pose, 140, 35);
      if (!('wet' in createPip({ preset, seed: 7 }))) continue;
      // Long enough for the whole round of a cheer under water.
      film(`under water ${pose}`, 210, 30, (figure, i) => { if (i === 0) figure.wet(1); });
      // The water comes and goes again, with a hop on the way.
      film(`water passing ${pose}`, 150, 15, (figure, i) => {
        if (i === 20) figure.wet(1);
        if (i === 25 || i === 100) figure.hop();
        if (i === 90) figure.wet(0);
      });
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
