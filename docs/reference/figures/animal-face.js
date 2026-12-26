/** @file Trial: painted eyes for all animals in one material; what each eye does is a number per animal. */
import { MeshStandardMaterial, Vector4 } from 'three';
export const MOST = 16;
export function createAnimalMaterial() {
  const faces = Array.from({ length: MOST }, () => new Vector4());
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFaces = { value: faces };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 eye;\nuniform vec4 uFaces[${MOST}];\nvarying vec3 vEye;\nvarying vec4 vState;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvEye = eye;\n\tvState = uFaces[ int( max( 0.0, abs( eye.z ) - 1.0 ) + 0.5 ) ];');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */`#include <common>
varying vec3 vEye; varying vec4 vState;
float soft( float d ) { float w = max( fwidth( d ), 1e-5 ); return clamp( 0.5 - d / w, 0.0, 1.0 ); }
vec3 paintEye( vec3 base ) {
	if ( abs( vEye.z ) < 0.5 ) return base;
	vec3 ink = vec3( 0.0194, 0.0368, 0.0497 );
	vec2 e = vEye.xy; float s = sign( vEye.z );
	float shut = vState.x, joy = vState.y;
	float r = length( e );
	float top = mix( 1.2, -0.25, shut ) - 0.28 * shut * ( 1.0 - e.x * e.x );
	float low = mix( -1.3, 0.15, joy ) + 0.36 * joy * ( 1.0 - e.x * e.x );
	vec3 col = base;
	float shown = 1.0 - step( 0.97, max( shut, joy ) );
	col = mix( col, ink, soft( max( r - 0.99, max( e.y - top - 0.10, low - e.y - 0.08 ) ) ) * shown );
	vec2 g = e - vState.zw * 0.24 * vec2( 1.0, 1.0 );
	vec3 inside = vec3( 1.0 );
	inside = mix( inside, mix( ink, vec3( 0.13, 0.075, 0.05 ), smoothstep( -0.2, -0.7, g.y ) ), soft( length( g / vec2( 0.76, 0.81 ) ) - 1.0 ) );
	inside = mix( inside, vec3( 1.0 ), soft( length( g - vec2( 0.24, 0.32 ) ) - 0.23 ) );
	inside = mix( inside, vec3( 1.0 ), soft( length( g - vec2( -0.22, -0.34 ) ) - 0.10 ) );
	float edge = 0.90 - 0.07 * clamp( e.y, 0.0, 1.0 );
	col = mix( col, inside, soft( max( r - edge, max( e.y - top, low - e.y ) ) ) * shown );
	float line = joy > shut ? low : top;
	float much = max( smoothstep( 0.8, 0.96, shut ), smoothstep( 0.8, 0.96, joy ) );
	col = mix( col, ink, soft( max( abs( e.y - line ) - 0.13 * sqrt( max( 0.0, 1.0 - e.x * e.x * 0.9 ) ), abs( e.x ) - 0.93 ) ) * much );
	return col;
}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb = paintEye( diffuseColor.rgb );');
  };
  material.customProgramCacheKey = () => 'pip-animals';
  return { material, faces };
}
