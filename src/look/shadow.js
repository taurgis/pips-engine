/**
 * @file The one place where the engine changes how Three.js looks into the shadow
 * map. Three.js takes five samples and turns them by a random angle in every pixel,
 * which costs sines and leaves a fine grain. Four fixed places give the same soft
 * edge without the grain, and the frame is cheaper (IM3, docs/improvements.md).
 */

import { ShaderChunk } from 'three';

/** The code of Three.js' soft lookup: from its random angle to the last of its five samples. */
const FROM = 'float phi = ';
const TO = '* 0.2;';

/**
 * Puts other code in place of Three.js' soft lookup. It reads `shadowCoord`,
 * `shadowMap`, `shadowRadius` and `texelSize` and sets `shadow`. Call before the
 * first draw, once.
 *
 * @param {string} glsl
 * @returns {boolean} false when Three.js has changed; then nothing was done
 */
export function replaceShadowLookup(glsl) {
  const chunk = ShaderChunk.shadowmap_pars_fragment;
  const from = typeof chunk === 'string' ? chunk.indexOf(FROM) : -1;
  const to = from < 0 ? -1 : chunk.indexOf(TO, from);
  if (to < 0) {
    console.warn('Shadow lookup kept: the Three.js shadow chunk has changed');
    return false;
  }
  ShaderChunk.shadowmap_pars_fragment = chunk.slice(0, from) + glsl + chunk.slice(to + TO.length);
  return true;
}

/** The same soft edge from four fixed places: no sines, no grain. */
export const FOUR_PLACES = /* glsl */`
vec2 o = texelSize * shadowRadius * 0.75;
shadow = (
	texture( shadowMap, vec3( shadowCoord.xy + vec2( -o.x, -o.y * 0.4 ), shadowCoord.z ) ) +
	texture( shadowMap, vec3( shadowCoord.xy + vec2( o.x * 0.4, -o.y ), shadowCoord.z ) ) +
	texture( shadowMap, vec3( shadowCoord.xy + vec2( o.x, o.y * 0.4 ), shadowCoord.z ) ) +
	texture( shadowMap, vec3( shadowCoord.xy + vec2( -o.x * 0.4, o.y ), shadowCoord.z ) )
) * 0.25;
`;

let installed = false;

/** Swaps the soft lookup of every shadow that is drawn after it. Call before the first draw. */
export function installSoftShadow() {
  // A second swap would hit the lookup of point lights, which starts with the same words.
  installed ||= replaceShadowLookup(FOUR_PLACES);
}
