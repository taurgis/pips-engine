/**
 * The second test: what the first one left open. What more triangles, loose pieces,
 * figures, a texture and a see-through layer cost, what keeping the still picture
 * saves, and how many pictures the chip can do when nobody waits for each of them.
 */
import {
  BufferAttribute, BufferGeometry, CanvasTexture, FramebufferTexture, Group, Mesh, NormalBlending, PlaneGeometry,
  RepeatWrapping, ShaderMaterial, UniformsLib, UniformsUtils, Vector2,
} from 'three';
import { createPip } from '../../src/fox/Pip.js';
import { actorInk, plainMaterial, soft } from '../../src/look/materials.js';
import { FOUR, material, shadowChunk } from './setups.js';

/** @typedef {ReturnType<typeof import('./scenes.js').createStage>} Stage */

/**
 * `show`: as in setups.js. `extra`: what is put in, on or in place of something. `still`: the shadow map
 * is not drawn again. `shadow: 'off'`: no shadow at all.
 * @type {ReadonlyArray<{ id: string, show: 'empty'|'busy', extra?: 'dense'|'pieces'|'pips'|'paper'|'veil'|'four'|'kept'|'near'|'face', still?: boolean, shadow?: 'off' }>}
 */
export const SECOND = Object.freeze([
  { id: 'bare', show: 'empty', shadow: 'off' },
  { id: 'busy', show: 'busy' },
  { id: 'held', show: 'busy', still: true },
  { id: 'dense', show: 'busy', extra: 'dense' },
  { id: 'pieces', show: 'busy', extra: 'pieces' },
  { id: 'pips', show: 'busy', extra: 'pips' },
  { id: 'near', show: 'busy', extra: 'near' },
  { id: 'face', show: 'busy', extra: 'face' },
  { id: 'paper', show: 'busy', extra: 'paper' },
  { id: 'veil', show: 'busy', extra: 'veil' },
  { id: 'four', show: 'busy', extra: 'four' },
  { id: 'kept', show: 'busy', extra: 'kept' },
]);

/** More Pips beside the one that is there. */
const PIPS = 7;
/** Loose pieces a toy falls into. */
const PIECES = 10;

/** Every triangle as four, in the same place: the same picture from four times as many. @internal */
export function fourfold(geometry) {
  const index = geometry.index.array;
  const made = new BufferGeometry();
  // Corner a, b, c and the middles ab, bc, ca, as weights of the three corners.
  const spots = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]];
  for (const [name, from] of Object.entries(geometry.attributes)) {
    const size = from.itemSize;
    const to = new Float32Array(index.length * 2 * size);
    let at = 0;
    for (let i = 0; i < index.length; i += 3) {
      for (const weights of spots) {
        for (let k = 0; k < size; k++) {
          to[at++] = weights.reduce((sum, w, corner) => sum + w * from.getComponent(index[i + corner], k), 0);
        }
      }
    }
    made.setAttribute(name, new BufferAttribute(to, size));
  }
  const order = [];
  for (let i = 0; i < index.length * 2; i += 6) order.push(...[0, 3, 5, 3, 1, 4, 5, 4, 2, 3, 4, 5].map((k) => i + k));
  made.setIndex(order);
  return made;
}

/** A sheet of grey spots, made here: nothing is fetched. */
function grain() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const pen = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const grey = 225 + ((x * 13 + y * 29 + ((x * y) >> 4)) % 31);
      pen.fillStyle = `rgb(${grey}, ${grey}, ${grey})`;
      pen.fillRect(x, y, 4, 4);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
}

/** The toon material with one texture laid over the ground from above. */
function paperMaterial(texture) {
  const made = soft();
  made.onBeforeCompile = (shader) => {
    shader.uniforms.uPaper = { value: texture };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPaper;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvPaper = position.xz * 0.5;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uPaper;\nvarying vec2 vPaper;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb *= texture2D( uPaper, vPaper ).rgb;');
  };
  made.customProgramCacheKey = () => 'device-paper';
  return made;
}

/** A faint layer over the whole screen: light from above, or mist. */
function veil(texture) {
  const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { uPaper: { value: texture } },
    vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: 'uniform sampler2D uPaper; varying vec2 vAt; void main() { gl_FragColor = vec4( 1.0, 0.96, 0.84, 0.16 * vAt.y * texture2D( uPaper, vAt ).r ); }',
    transparent: true, blending: NormalBlending, depthTest: false, depthWrite: false, toneMapped: false,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return mesh;
}

/**
 * The still ground from two pictures of it, one all in the sun and one all in the shade. The shadow map says
 * per pixel which of the two: the same picture, without working out the light again.
 */
function keptMaterial(lit, shade) {
  const shadows = shadowChunk(FOUR);
  if (!shadows) return null;
  const made = new ShaderMaterial({
    lights: true,
    toneMapped: false,
    uniforms: UniformsUtils.merge([UniformsLib.lights, { uLit: { value: null }, uShade: { value: null } }]),
    vertexShader: `#include <common>
      #include <shadowmap_pars_vertex>
      void main() {
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        #include <worldpos_vertex>
        #include <shadowmap_vertex>
      }`,
    fragmentShader: `uniform sampler2D uLit;
      uniform sampler2D uShade;
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      ${shadows}
      #include <shadowmask_pars_fragment>
      void main() {
        ivec2 at = ivec2( gl_FragCoord.xy );
        gl_FragColor = vec4( mix( texelFetch( uShade, at, 0 ).rgb, texelFetch( uLit, at, 0 ).rgb, getShadowMask() ), 1.0 );
      }`,
  });
  made.uniforms.uLit.value = lit;
  made.uniforms.uShade.value = shade;
  return made;
}

/** Puts the extras of the second test in the scene of the first. @param {Stage} stage */
export function createExtras(stage) {
  const { scene, ground, toys } = stage;
  const texture = grain();
  const paper = paperMaterial(texture);
  const layer = veil(texture);
  // Kept ground reads the shadow in four places. Without this line nobody sees what the keeping itself gives.
  const four = material({ shadow: 'four' });
  const dense = new Group();
  const pieces = new Group();
  for (const toy of /** @type {Mesh[]} */ (toys.children)) {
    const add = (group, geometry) => {
      const mesh = new Mesh(geometry, plainMaterial);
      mesh.position.copy(toy.position);
      mesh.rotation.copy(toy.rotation);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.add(new Mesh(geometry, actorInk));
      group.add(mesh);
    };
    add(dense, fourfold(toy.geometry));
    const count = /** @type {BufferAttribute} */ (toy.geometry.index).count;
    const each = Math.ceil(count / PIECES / 3) * 3;
    for (let from = 0; from < count; from += each) {
      const part = new BufferGeometry();
      for (const [name, attribute] of Object.entries(toy.geometry.attributes)) part.setAttribute(name, attribute);
      part.setIndex(toy.geometry.index);
      part.setDrawRange(from, Math.min(each, count - from));
      add(pieces, part);
    }
  }
  const crowd = Array.from({ length: PIPS }, (_, i) => {
    const pip = createPip({ preset: 'balanced', seed: i + 1 });
    pip.group.position.set((i - (PIPS - 1) / 2) * 1.1, 0, -4);
    pip.setPose('wave');
    return pip;
  });
  const pips = new Group();
  pips.add(...crowd.map((pip) => pip.group));
  scene.add(dense, pieces, pips, layer);
  /** @type {FramebufferTexture[]} */
  let prints = [];
  /** @type {ShaderMaterial|null} */
  let kept = null;

  /** @param {typeof SECOND[number]['extra']} [extra] */
  function show(extra) {
    dense.visible = extra === 'dense';
    pieces.visible = extra === 'pieces';
    if (dense.visible || pieces.visible) toys.visible = false;
    pips.visible = extra === 'pips';
    layer.visible = extra === 'veil';
    if (extra === 'near' || extra === 'face') stage.near(extra === 'face');
    if (extra === 'paper') ground.material = paper;
    if (extra === 'four' && four) ground.material = four;
    if (extra === 'kept' && kept) ground.material = kept;
  }

  return {
    get kept() { return kept; },
    /** Takes the two pictures of the ground, at the size that is drawn now. */
    keep(renderer) {
      const { sun, camera } = stage;
      const size = renderer.getDrawingBufferSize(new Vector2());
      prints = [new FramebufferTexture(size.x, size.y), new FramebufferTexture(size.x, size.y)];
      const { intensity } = sun;
      stage.set('ground', plainMaterial, true);
      show();
      ground.receiveShadow = false;
      for (const [i, strong] of [intensity, 0].entries()) {
        sun.intensity = strong;
        renderer.render(scene, camera);
        renderer.copyFramebufferToTexture(prints[i]);
      }
      sun.intensity = intensity;
      ground.receiveShadow = true;
      kept = keptMaterial(prints[0], prints[1]);
    },
    show,
    /** @param {number} dt */
    update(dt) {
      if (pips.visible) for (const pip of crowd) pip.update(dt);
    },
    dispose() {
      for (const pip of crowd) pip.dispose();
      for (const group of [dense, pieces]) for (const mesh of /** @type {Mesh[]} */ (group.children)) mesh.geometry.dispose();
      layer.geometry.dispose();
      for (const made of [paper, layer.material, texture, four, kept, ...prints]) made?.dispose();
    },
  };
}
