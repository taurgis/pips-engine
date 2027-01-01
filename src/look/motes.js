/**
 * @file Dust and seeds in the sun, or sparks at night: small soft dots that drift
 * in a box, one draw call, two triangles each, moved by the graphics chip. In
 * calm motion they stand still.
 */

import {
  AdditiveBlending, BufferAttribute, Color, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, ShaderMaterial,
} from 'three';
import { random } from '../world/random.js';

/** The moment at which they stand in calm motion. */
const STILL = 3;

const number = (x) => Number(x).toFixed(4);

/**
 * @param {Object} [options]
 * @param {number} [options.count]
 * @param {number[][]} [options.box] `[[left, right], [low, high], [back, front]]` in the mesh's own units
 * @param {number} [options.size] half a dot, in the same units; some are a few times larger and fainter
 * @param {string} [options.colour]
 * @param {number} [options.alpha] of the brightest
 * @param {boolean} [options.add] light on the dark, as sparks at night; else dust over what is behind
 * @param {number} [options.blink] how much they come and go, 0 to 1
 * @param {number} [options.drift] how far they wander
 * @param {number} [options.seed]
 * @param {number} [options.order] render order
 */
export function createMotes({
  count = 46, box = [[-6, 6], [0.3, 4.2], [-5, 2.5]], size = 0.05, colour = '#fff3c4', alpha = 0.8, add = false,
  blink = 0.5, drift = 1, seed = 5, order = 7,
} = {}) {
  const next = random(seed);
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const spot = new Float32Array(count * 4);
  const more = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    box.forEach(([from, to], k) => { spot[i * 4 + k] = from + (to - from) * next(); });
    spot[i * 4 + 3] = next() * Math.PI * 2;
    // Many small ones and a few large, faint ones.
    const big = next() ** 3;
    more.set([0.55 + big * 1.9, 1 - big * 0.6, 0.6 + next() * 0.8], i * 3);
  }
  geometry.setAttribute('spot', new InstancedBufferAttribute(spot, 4));
  geometry.setAttribute('more', new InstancedBufferAttribute(more, 3));
  geometry.instanceCount = count;
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: add ? AdditiveBlending : NormalBlending,
    uniforms: { time: { value: STILL }, tint: { value: new Color(colour).convertLinearToSRGB() } },
    vertexShader: /* glsl */`
      attribute vec4 spot; attribute vec3 more; uniform float time; varying vec2 at; varying float shine;
      void main() {
        at = position.xy;
        float t = time * more.z * 0.35 + spot.w;
        vec3 p = spot.xyz + ${number(drift)} * vec3( sin( t ) * 0.5 + sin( t * 0.37 ) * 0.7, sin( t * 0.8 + 1.0 ) * 0.28, cos( t * 0.6 ) * 0.3 );
        shine = more.y * ( ${number(1 - blink)} + ${number(blink)} * ( 0.5 + 0.5 * sin( time * more.z * 1.3 + spot.w * 5.0 ) ) );
        vec4 v = modelViewMatrix * vec4( p, 1.0 );
        v.xy += position.xy * more.x * ${number(size)} * length( modelMatrix[0].xyz );
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 tint; varying vec2 at; varying float shine;
      void main() {
        float d = dot( at, at );
        if ( d > 1.0 ) discard;
        float soft = 1.0 - d;
        gl_FragColor = vec4( tint, soft * soft * shine * ${number(alpha)} );
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = 'motes';
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return {
    mesh,
    /** @param {number} time seconds @param {{ calm?: boolean }} [options] */
    update(time, { calm = false } = {}) {
      material.uniforms.time.value = calm ? STILL : time;
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}
