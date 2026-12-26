/** @file Trial: his face is painted on his head by the shader, sharp at every size: eyes, lids, brows, blush, mouth. */
import { MeshStandardMaterial } from 'three';
import { HEAD_CENTRE, HEAD_SCALE, restJoints } from '../../../src/fox/rig.js';

const REST = restJoints().head;
const f = (n) => Number(n).toFixed(5);
const glsl = /* glsl */`
uniform vec4 uEye;   // gaze x, gaze y, pupil size, open width
uniform vec4 uLid;   // left shut, right shut, joy, worry
uniform float uSize; // of his eyes, 1 in the first trial; the owner chose 0.78
uniform vec4 uMouth; // smile, open, brow, blush
varying vec3 vFace;
float soft( float d ) { float w = max( fwidth( d ), 1e-5 ); return clamp( 0.5 - d / w, 0.0, 1.0 ); }
float oval( vec2 p, vec2 r ) { float k = length( p / r ); return ( k - 1.0 ) * min( r.x, r.y ); }
vec3 paintFace( vec3 base ) {
	vec3 ink = vec3( 0.0194, 0.0368, 0.0497 );
	vec3 dark = vec3( 0.539, 0.102, 0.0091 );
	// his nose and the inside of his mouth are what they are
	if ( base.r < 0.2 && base.g < 0.05 ) return base;
	vec3 p = vFace;
	float s = p.x < 0.0 ? -1.0 : 1.0;
	float ax = abs( p.x );
	vec3 col = base;
	// Along the round of his head, not straight through it: an eye is as wide from the front as from aside.
	vec2 e = vec2( ( atan( ax, p.z - 0.03 ) - 0.545 ) * 0.146, p.y - 0.634 );
	e /= mix( uSize, 1.0, uLid.z * 0.7 );
	if ( p.z > 0.06 && p.y > 0.5 ) {
		// blush, soft, on the cheek
		float bl = length( vec2( ( ax - 0.128 ) / 0.036, ( p.y - 0.567 ) / 0.024 ) );
		col = mix( col, vec3( 1.0, 0.36, 0.27 ), ( 1.0 - smoothstep( 0.45, 1.0, bl ) ) * uMouth.w );
		float shut = p.x > 0.0 ? uLid.x : uLid.y;
		float joy = uLid.z;
		vec2 r = vec2( 0.0455, 0.056 * uEye.w );
		float eye = oval( e, r );
		float k = clamp( e.x / r.x, -1.3, 1.3 );
		// upper lid: comes down to a soft curve; lower lid: joy pushes it up into an arch
		float top = mix( r.y * 1.05, -r.y * 0.30, shut ) - mix( 0.0, 0.016, shut ) * ( 1.0 - k * k );
		top -= ( 1.0 - shut ) * uLid.w * 0.020 * ( k * 0.7 + 0.45 );
		float low = mix( -r.y * 1.25, r.y * 0.22, joy ) + ( 0.010 + 0.016 * joy ) * ( 1.0 - k * k );
		float seen = max( eye, max( e.y - top, low - e.y ) );
		// iris: large and dark, two lights
		vec2 g = vec2( e.x * s - uEye.x * 0.0135, e.y - uEye.y * 0.0125 + 0.002 );
		vec3 inside = mix( vec3( 1.0 ), vec3( 0.70, 0.78, 0.88 ), smoothstep( 0.012, 0.0, top - e.y ) * 0.8 );
		vec2 pr = vec2( 0.0335, 0.0435 ) * uEye.z;
		float pu = oval( g, pr );
		vec3 iris = mix( ink, vec3( 0.13, 0.075, 0.05 ), smoothstep( -0.3, -1.0, g.y / pr.y ) );
		inside = mix( inside, iris, soft( pu ) );
		inside = mix( inside, vec3( 1.0 ), soft( length( ( g - vec2( 0.0115, 0.0175 ) ) / vec2( 1.0, 1.1 ) ) - 0.0108 ) );
		inside = mix( inside, vec3( 1.0 ), soft( length( g - vec2( -0.0105, -0.0195 ) ) - 0.0052 ) );
		// lash line: over the eye, heavier on top; it is all that is left when it is shut
		float up = clamp( e.y / r.y, 0.0, 1.0 );
		float ring = eye - mix( 0.0016, 0.0062, up );
		float shown = 1.0 - step( 0.985, max( shut, joy ) );
		float lidPart = max( ring, max( e.y - top - 0.0055, low - e.y - 0.004 - 0.004 * joy ) );
		col = mix( col, ink, soft( lidPart ) * shown );
		col = mix( col, inside, soft( seen ) * shown );
		// shut or glad: one curved stroke that tapers to its ends
		float width = 0.0066 * sqrt( max( 0.0, 1.0 - k * k * 0.82 ) );
		float edge = joy > shut ? low : top;
		float much = max( smoothstep( 0.80, 0.97, shut ), smoothstep( 0.80, 0.97, joy ) );
		float stroke = max( abs( e.y - edge ) - width, abs( e.x ) - r.x * 1.12 );
		col = mix( col, ink, soft( stroke ) * much );
		// brow
		float tilt = uLid.w * 0.55 - 0.12;
		vec2 b = vec2( e.x + 0.002, e.y - 0.083 - uMouth.z * 0.016 );
		b = vec2( b.x, b.y + b.x * tilt + b.x * b.x * 7.0 );
		col = mix( col, dark, soft( oval( b, vec2( 0.021, 0.0068 ) ) ) * 0.9 );
	}
	// mouth, on the muzzle: under his nose down, then along both sides and up
	if ( p.z > 0.15 ) {
		float smile = uMouth.x;
		float back = clamp( ( 0.302 - p.z ) / 0.115, 0.0, 1.3 );
		float line = 0.5455 - 0.006 * sin( min( back, 1.0 ) * 3.1416 ) + smile * 0.022 * back * back;
		float end = p.z - ( 0.302 - 0.115 * ( 0.72 + 0.28 * abs( smile ) ) );
		float open = uMouth.y;
		float drop = open * 0.034 * ( 1.0 - pow( min( back / 0.92, 1.0 ), 2.5 ) );
		float hole = max( max( p.y - line, line - drop - p.y ), -end );
		col = mix( col, vec3( 0.19, 0.022, 0.025 ), soft( hole ) * step( 0.03, open ) );
		col = mix( col, vec3( 1.0, 0.27, 0.24 ), soft( max( hole, p.y - line + drop * 0.55 ) ) * step( 0.2, open ) );
		float w = 0.0034 * ( 1.0 - 0.35 * back );
		float along = max( abs( p.y - line ) - w, -end );
		float under = max( ax - 0.0032, max( p.y - 0.562, line - p.y ) );
		if ( p.z > 0.27 ) along = min( along, under );
		if ( open > 0.03 ) along = min( along, max( abs( p.y - line + drop ) - w * 0.8, -end ) );
		col = mix( col, ink, soft( along ) );
	}
	return col;
}`;

/** One for each Pip: his own face. */
export function createFacePaint() {
  const uniforms = {
    uSize: { value: 0.78 },
    uEye: { value: { x: 0, y: 0, z: 1, w: 1 } }, uLid: { value: { x: 0, y: 0, z: 0, w: 0 } }, uMouth: { value: { x: 0.5, y: 0, z: 0, w: 0.75 } },
  };
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const home = REST.map((v) => f(v * 2)).join(', ');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFace;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n\tvFace = ( position - vec3( ${home} ) ) / ${f(HEAD_SCALE * 2)} + vec3( ${HEAD_CENTRE.map(f).join(', ')} );`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${glsl}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb = paintFace( diffuseColor.rgb );');
  };
  material.customProgramCacheKey = () => 'pip-face';
  return { material, uniforms };
}
