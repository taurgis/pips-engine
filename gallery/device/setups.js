/**
 * The measurements, and the materials that differ between them. Each id is one
 * line of the result; see messages.js for its name.
 */
import { CustomBlending, ConstantAlphaFactor, GreaterDepth, OneMinusConstantAlphaFactor, ShaderChunk } from 'three';
import { soft } from '../../src/look/materials.js';
import { FOUR_PLACES } from '../../src/look/shadow.js';

/**
 * `show`: what stands in the picture. `quality`: the games' picture quality.
 * `scale`: that part of its sharpness. `shadow`: how the shadow is read.
 * @type {ReadonlyArray<{ id: string, show: 'empty'|'ground'|'pip'|'busy'|'water'|'mirror'|'stacked'|'skinned',
 *   quality?: 'high'|'saver', scale?: number, shadow?: 'four'|'one'|'off', precision?: 'mediump' }>}
 */
export const SETUPS = Object.freeze([
  { id: 'empty', show: 'empty' },
  { id: 'ground', show: 'ground' },
  { id: 'pip', show: 'pip' },
  { id: 'busy', show: 'busy' },
  { id: 'shadow4', show: 'busy', shadow: 'four' },
  { id: 'shadow1', show: 'busy', shadow: 'one' },
  { id: 'shadow0', show: 'busy', shadow: 'off' },
  { id: 'sharp89', show: 'busy', scale: 0.89 },
  { id: 'sharp79', show: 'busy', scale: 0.79 },
  { id: 'sharp63', show: 'busy', scale: 0.63 },
  { id: 'high', show: 'busy', quality: 'high' },
  { id: 'low', show: 'busy', quality: 'saver' },
  { id: 'mediump', show: 'busy', precision: 'mediump' },
  { id: 'water', show: 'water' },
  { id: 'mirror', show: 'mirror' },
  // Four animals close up, stacked from shapes and of one piece (docs/animals.md, AN2).
  { id: 'stacked', show: 'stacked' },
  { id: 'skinned', show: 'skinned' },
]);

/** Four fixed places in the shadow map (docs/improvements.md, IM3): the engine's since 0.6.0. */
export const FOUR = FOUR_PLACES;
const ONE = 'shadow = texture( shadowMap, vec3( shadowCoord.xy, shadowCoord.z ) );';

/** Three.js reads the shadow five times, turned by chance per pixel; this puts other code there. Null when not found. @internal */
export function shadowChunk(code, chunk = ShaderChunk.shadowmap_pars_fragment) {
  const from = chunk.indexOf('float phi = ');
  const to = chunk.indexOf('* 0.2;', from);
  if (from < 0 || to < 0) return null;
  return chunk.slice(0, from) + code + chunk.slice(to + '* 0.2;'.length);
}

/**
 * The toon material of one measurement. `fresh` makes a shader no browser has
 * built before.
 * @param {{ shadow?: string, precision?: string }} setup
 * @returns null when the shadow code of Three.js has changed
 */
export function material({ shadow, precision }, fresh = 0) {
  const made = soft();
  if (fresh) made.defines = { ...made.defines, PIP_FRESH: fresh };
  if (precision) made.precision = precision;
  if (shadow === 'four' || shadow === 'one') {
    const chunk = shadowChunk(shadow === 'four' ? FOUR : ONE);
    if (!chunk) return null;
    made.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', chunk);
    };
    made.customProgramCacheKey = () => `device-shadow-${shadow}`;
  }
  return made;
}

/**
 * What stands at the water, drawn once more upside down: only where something
 * nearer (the water) has been drawn, half see-through, with a slight wave.
 */
export function mirrorMaterial() {
  const made = soft();
  Object.assign(made, {
    depthFunc: GreaterDepth, depthWrite: false, transparent: false,
    blending: CustomBlending, blendSrc: ConstantAlphaFactor, blendDst: OneMinusConstantAlphaFactor, blendAlpha: 0.4,
  });
  made.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed.x += sin( position.y * 18.0 ) * 0.02;');
  };
  made.customProgramCacheKey = () => 'device-mirror';
  return made;
}
