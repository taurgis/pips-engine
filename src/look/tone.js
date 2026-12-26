/**
 * @file The colours of every picture: a curve in the shaders that draw anyway, with
 * no pass over the whole screen, so every quality has it. Each game says which
 * curve: `FILM` is the film curve with a little more colour and cooler shadows,
 * and a game may bring its own.
 */

import { ACESFilmicToneMapping, CustomToneMapping, ShaderChunk } from 'three';

const EMPTY = 'vec3 CustomToneMapping( vec3 color ) { return color; }';

/** A curve is GLSL with one function `vec3 CustomToneMapping( vec3 color )`. */
export const FILM = /* glsl */`
vec3 CustomToneMapping( vec3 color ) {
	vec3 film = ACESFilmicToneMapping( color );
	float light = dot( film, vec3( 0.2126, 0.7152, 0.0722 ) );
	film = max( vec3( 0.0 ), mix( vec3( light ), film, 1.16 ) );
	film *= mix( vec3( 0.94, 0.96, 1.07 ), vec3( 1.0 ), smoothstep( 0.0, 0.26, light ) );
	return clamp( film, 0.0, 1.0 );
}
`;

/** The curve that is in Three.js now: it can be set once a page. */
let installed = '';

/**
 * Puts a curve in place. All renderers of a page then use it.
 *
 * @param {string} curve
 * @returns {import('three').ToneMapping} what `renderer.toneMapping` gets: our curve,
 *   or the plain film curve if Three.js changed or another curve is in place already
 */
export function toneCurve(curve) {
  if (installed === curve) return CustomToneMapping;
  const chunk = ShaderChunk.tonemapping_pars_fragment;
  if (installed || typeof chunk !== 'string' || !chunk.includes(EMPTY)) {
    console.warn('Colour grade skipped: the Three.js tone mapping chunk has changed, or has a curve already');
    return ACESFilmicToneMapping;
  }
  ShaderChunk.tonemapping_pars_fragment = chunk.replace(EMPTY, curve);
  installed = curve;
  return CustomToneMapping;
}
