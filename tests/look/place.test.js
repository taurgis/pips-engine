/** What a place asks: the line per floor, the light edge, the mist round the board, the light from below. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, PerspectiveCamera, Scene } from 'three';
import { addLights } from '../../src/look/lights.js';
import { inkMaterial, plainMaterial, sceneryMist, soft, withMist } from '../../src/look/materials.js';
import { createPlaces } from '../../src/look/place.js';

/** A renderer that only writes down what it is asked to draw. */
function setup({ fresh = false } = {}) {
  const drawn = [];
  const mist = [];
  /** @type {{ width: number, ink: string, dark: number }[]} the actor line as each picture had it */
  const lines = [];
  const renderer = {
    renderBufferDirect: (camera, scene, geometry, material) => drawn.push(material),
    render: () => {
      mist.push({ strength: sceneryMist.uMist.value.w, grey: sceneryMist.uMistFade.value.y, box: sceneryMist.uMistBox.value.toArray() });
      const { uThickness, uInk, uDark } = ink.actor.uniforms;
      lines.push({ width: uThickness.value, ink: uInk.value.getHexString(), dark: uDark.value });
    },
    getDrawingBufferSize: (into) => into.set(800, 600),
    getPixelRatio: () => 2,
  };
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 800 / 600, 1, 100);
  camera.position.set(0, 0, 10);
  addLights(scene);
  const sky = /** @type {any} */ (scene.children.find((child) => /** @type {any} */ (child).isHemisphereLight));
  const ink = { actor: inkMaterial(0.022, { foot: 0, floor: 0 }), scene: inkMaterial(0.022, { foot: 0, floor: 0 }) };
  const places = createPlaces({ renderer, scene, camera, ink, fresh });
  const draw = (material) => renderer.renderBufferDirect(camera, scene, null, material, new Mesh(), null);
  /** The actor line in a picture of the board. */
  const lineNow = () => {
    renderer.render(scene, camera);
    return lines.at(-1);
  };
  return { renderer, scene, camera, sky, ink, places, drawn, mist, lines, draw, lineNow };
}

const widthOf = (material) => material.uniforms.uThickness.value;

test('a light floor makes the line darker and thicker, and no place takes it back', () => {
  const { ink, places, lineNow } = setup();
  places.set({ floor: 'light' });
  const light = lineNow();
  assert.ok(light.width > 0.035);
  assert.equal(light.ink, '12353b');
  assert.equal(widthOf(ink.scene), 0.022);
  places.set(null);
  assert.deepEqual(lineNow(), { width: 0.022, ink: '2e5a5f', dark: 0.055 });
});

// Every screen of a game shares the line materials, and a start screen has a renderer of its own.
test('the line of a place is in the pictures of this renderer only: another screen keeps the line as it was', () => {
  const { ink, places, renderer, camera, lines, lineNow } = setup();
  const was = () => [widthOf(ink.actor), ink.actor.uniforms.uInk.value.getHexString(), ink.actor.uniforms.uDark.value];
  places.set({ floor: 'light' });
  assert.deepEqual(was(), [0.022, '2e5a5f', 0.055], 'as the level is built, before any picture of it');
  lineNow();
  assert.deepEqual(was(), [0.022, '2e5a5f', 0.055], 'after a picture of the board');
  // Whatever else this renderer draws, such as a portrait for a card, has the place's line.
  renderer.render(new Scene(), camera);
  assert.ok(lines.at(-1).width > 0.035);
  // A game may set the line itself: that comes back after a picture, too.
  ink.actor.uniforms.uThickness.value = 0.03;
  lineNow();
  assert.equal(widthOf(ink.actor), 0.03);
});

test('a dark floor draws a light edge before what wears the actor line, and nothing else', () => {
  const { renderer, ink, places, drawn, draw } = setup({ fresh: true });
  draw(ink.actor);
  assert.equal(drawn.length, 1);
  places.set({ floor: 'dark', line: { back: 0.02 } });
  drawn.length = 0;
  draw(ink.scene);
  draw(plainMaterial);
  draw(ink.actor);
  assert.deepEqual(drawn.length, 4);
  const [, , edge, line] = drawn;
  assert.equal(line, ink.actor);
  assert.ok(widthOf(edge) > widthOf(line));
  assert.equal(edge.uniforms.uBack.value, 0.02);
  assert.equal(edge.uniforms.uOwn.value, 0);
  const sign = new Mesh();
  sign.userData.edge = false;
  drawn.length = 0;
  renderer.renderBufferDirect(null, null, null, ink.actor, sign, null);
  assert.deepEqual(drawn, [ink.actor]);
  places.set({ floor: 'light' });
  drawn.length = 0;
  draw(ink.actor);
  assert.equal(drawn.length, 1);
});

test('the lines take the hue of their figure only when the colours are fresh', () => {
  for (const fresh of [false, true]) {
    const { ink } = setup({ fresh });
    assert.equal(ink.actor.uniforms.uOwn.value, fresh ? 1 : 0);
    assert.equal(ink.scene.uniforms.uOwn.value, fresh ? 1 : 0);
  }
});

test('the mist is there for pictures of the board only, round the corners as the camera sees them', () => {
  const { renderer, scene, camera, places, mist } = setup();
  places.set({ mist: { strength: 0.4, grey: 0.2, around: [[-1, -1, 0], [1, 1, 0]] } });
  renderer.render(scene, camera);
  renderer.render(new Scene(), camera);
  const [board, other] = mist;
  assert.equal(board.strength, 0.4);
  assert.equal(board.grey, 0.2);
  const [left, bottom, right, top] = board.box;
  assert.ok(left > 250 && left < 400 && right > 400 && right < 550, `${left} ${right}`);
  assert.ok(bottom > 150 && bottom < 300 && top > 300 && top < 450, `${bottom} ${top}`);
  assert.equal(other.strength, 0);
  assert.equal(sceneryMist.uMist.value.w, 0);
});

test('the light from below takes the colour of the place, and goes back', () => {
  const { sky, places } = setup();
  const was = sky.groundColor.getHexString();
  places.set({ below: '#336644' });
  assert.equal(sky.groundColor.getHexString(), '336644');
  places.set({});
  assert.equal(sky.groundColor.getHexString(), was);
  // A game that colours this light itself keeps its colour through a place without one.
  sky.groundColor.set('#123456');
  places.set({ floor: 'light' });
  places.set(null);
  assert.equal(sky.groundColor.getHexString(), '123456');
});

test('withMist keeps what a material did to its shader, and keeps its programs apart', () => {
  const material = soft();
  material.onBeforeCompile = (shader) => { shader.vertexShader += '// own'; };
  material.customProgramCacheKey = () => 'own';
  assert.equal(withMist(material), material);
  withMist(material);
  assert.equal(material.customProgramCacheKey(), 'own|pip-mist');
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {\n#include <colorspace_fragment>\n}' };
  material.onBeforeCompile(shader, null);
  assert.equal(shader.vertexShader, '// own');
  assert.ok(shader.uniforms.uMist);
  assert.equal(shader.fragmentShader.match(/mistOut =/g).length, 1);
  const bare = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() { gl_FragColor = vec4( 1.0 ); }' };
  material.onBeforeCompile(bare, null);
  assert.ok(bare.fragmentShader.trim().endsWith('}'));
  assert.match(bare.fragmentShader, /mistOut =/);
});

test('Extra clear thickens the line or the edge and sends the surroundings further back, on the place that is set', () => {
  const { renderer, scene, camera, ink, places, mist, drawn, draw, lineNow } = setup();
  places.set({ floor: 'light', mist: { strength: 0.3, grey: 0.15 } });
  const line = lineNow().width;
  places.setExtraClear(true);
  assert.ok(lineNow().width > line * 1.2);
  renderer.render(scene, camera);
  assert.deepEqual([mist.at(-1).strength, mist.at(-1).grey], [0.7, 0.8]);
  places.set({ floor: 'light', mist: { color: '#000000', strength: 0.3 }, extraMist: { strength: 0.9, soft: 10 } });
  renderer.render(scene, camera);
  assert.equal(mist.at(-1).strength, 0.9);
  places.set({ floor: 'dark' });
  assert.equal(lineNow().width, 0.022);
  drawn.length = 0;
  draw(ink.actor);
  assert.ok(Math.abs(widthOf(drawn[0]) - 0.085) < 0.001);
  places.setExtraClear(false);
  drawn.length = 0;
  draw(ink.actor);
  assert.equal(widthOf(drawn[0]), 0.05);
});

test('Extra clear leaves a screen that is no place as it was', () => {
  const { places, lineNow } = setup();
  places.setExtraClear(true);
  assert.equal(lineNow().width, 0.022);
  places.set(null);
  assert.equal(lineNow().width, 0.022);
});
