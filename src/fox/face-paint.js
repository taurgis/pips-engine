/**
 * @file His face. Brows, blush, mouth and the strokes of shut and glad eyes are painted on his
 * head by the shader, per pixel, sharp at every size. His open eyes are shapes (head.js): the
 * bones `lids` and `gaze` squash them as he shuts them, until a painted stroke takes over.
 */
import { MeshStandardMaterial } from 'three';
import { HEAD_CENTRE, HEAD_SCALE, restJoints } from './rig.js';
import { NAMES, SIZE } from './shape.js';

const REST = restJoints().head;
const f = (n) => Number(n).toFixed(5);
/** The upper lid: how high its edge is, `x` outwards from the middle of an eye. Round, and higher
 *  towards his nose than outwards: a flat lid looks sly, and one that only squashed his eyes or
 *  that came down towards his nose would look cross. */
const lid = /* glsl */`
uniform vec4 uLid;
float lidEdge( float x ) {
	float low = 0.688 - uLid.x * 0.075 - ( x + 0.012 ) * ( x + 0.012 ) * 13.0 - x * 0.45;
	// It takes its shape as it comes down: open, it is above the eye.
	return mix( 0.70, low, min( 1.0, uLid.x * 2.5 ) );
}
float aside( vec3 p ) { return ( atan( abs( p.x ), p.z - 0.03 ) - 0.467 ) * 0.146; }`;

const glsl = /* glsl */`
// uLid: how far the upper lids are down, shut, glad, worry
uniform vec4 uMouth; // smile, open, brow, blush
varying vec3 vFace;
varying float vEye;
float soft( float d ) { float w = max( fwidth( d ), 1e-5 ); return clamp( 0.5 - d / w, 0.0, 1.0 ); }
float oval( vec2 p, vec2 r ) { float k = length( p / r ); return ( k - 1.0 ) * min( r.x, r.y ); }
vec3 paintFace( vec3 base ) {
	vec3 ink = vec3( 0.0194, 0.0368, 0.0497 );
	vec3 dark = vec3( 0.539, 0.102, 0.0091 );
	vec3 p = vFace;
	float s = p.x < 0.0 ? -1.0 : 1.0;
	float ax = abs( p.x );
	// Along the round of his head, not straight through it: an eye is as wide from the front as from aside.
	vec2 e = vec2( aside( p ), p.y - 0.625 );
	// His open eyes are shapes, not paint. Under a lid that is down, they end at its edge (the vertex
	// shader): what lies on the edge is the lid itself, and just under it runs its dark rim.
	if ( vEye > 0.5 ) {
		float edge = lidEdge( e.x );
		if ( uLid.x > 0.0 && p.y > edge - 0.006 ) return p.y > edge - 0.0008 ? vec3( 0.80, 0.19, 0.02 ) : ink;
		return base;
	}
	// his nose and the inside of his mouth are what they are
	if ( ( base.r < 0.2 && base.g < 0.05 ) || base.b > 0.97 ) return base;
	vec3 col = base;
	if ( p.z > 0.06 && p.y > 0.5 ) {
		// blush, soft, on the cheek
		float bl = length( vec2( ( ax - 0.128 ) / 0.036, ( p.y - 0.567 ) / 0.024 ) );
		col = mix( col, vec3( 1.0, 0.36, 0.27 ), ( 1.0 - smoothstep( 0.45, 1.0, bl ) ) * uMouth.w );
		float shut = uLid.y;
		float joy = uLid.z;
		vec2 r = vec2( 0.0455, 0.056 );
		float k = clamp( e.x / r.x, -1.3, 1.3 );
		// upper lid: comes down to a soft curve; lower lid: joy pushes it up into an arch
		float top = mix( r.y * 1.05, -r.y * 0.30, shut ) - mix( 0.0, 0.016, shut ) * ( 1.0 - k * k );
		top -= ( 1.0 - shut ) * uLid.w * 0.020 * ( k * 0.7 + 0.45 );
		float low = mix( -r.y * 1.25, r.y * 0.22, joy ) + ( 0.010 + 0.016 * joy ) * ( 1.0 - k * k );
		// shut or glad: one curved stroke that tapers to its ends
		float width = 0.0066 * sqrt( max( 0.0, 1.0 - k * k * 0.82 ) );
		float edge = joy > shut ? low : top;
		float much = max( shut, joy );
		float stroke = max( abs( e.y - edge ) - width, abs( e.x ) - r.x * 1.12 );
		col = mix( col, ink, soft( stroke ) * much );
		// brow
		float tilt = uLid.w * 0.55 - 0.12;
		// (it keeps its own place, apart from the eyes)
		vec2 b = vec2( ( atan( ax, p.z - 0.03 ) - 0.545 ) * 0.146 + 0.002, p.y - 0.717 - uMouth.z * 0.016 );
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

/** The sums of the shader, for the drawing test: `face-flat.js` does the same without one. */
export const FACE_GLSL = Object.freeze({ lid, paint: glsl });

/** Open less than this, his eyes are gone and the arc of a glad eye stands for them. */
const GONE = 0.14;
/** Shut further than this, the eyes are gone under the lid and a stroke stands for them. */
const SHUT = 0.86;

/**
 * His eyes and mouth for this moment: what is painted, and the bones that hide and squash his eyes.
 * @param {Record<string, any>} bones of figure.js
 * @param {ReturnType<typeof createFacePaint>} paint
 * @param {import('./sheet.js').Sheet} sheet @param {import('./figure.js').Face} face
 */
export function applyFace(bones, paint, sheet, face) {
  const { uLid, uMouth } = paint.uniforms;
  const shut = Math.min(1, Math.max(0, face.lids, sheet.lids));
  // Glad eyes are open or an arc, never half shut: that looks sleepy.
  const glad = Math.min(1, Math.max(0, ((face.joy ?? 0) - 0.3) / 0.35));
  const joy = glad * glad * (3 - 2 * glad) * (1 - shut);
  const gone = shut >= SHUT || 1 - joy < GONE;
  const unit = HEAD_SCALE * SIZE;
  const { gaze, lids, mouth } = bones;
  const { home } = gaze.userData;
  gaze.position.set(home.x + face.gazeX * 0.0125 * unit, home.y + face.gazeY * 0.01 * unit, home.z - Math.abs(face.gazeX) * 0.002 * unit);
  // Glad eyes are squashed away. The bones never jump: what is gone is hidden by the material.
  const tall = Math.max(0.001, (1 - joy) * (1 + 0.07 * (face.wide ?? 0)));
  for (const bone of [gaze, lids]) bone.scale.set(1, tall, 1);
  Object.assign(uLid.value, { x: shut, y: gone && shut >= joy ? 1 : 0, z: gone && joy > shut ? 1 : 0, w: face.worry ?? 0 });

  const gape = Math.min(1.35, Math.max(0, face.mouth, sheet.mouth));
  Object.assign(uMouth.value, { x: face.smile ?? 0.5, y: Math.min(1, gape * 1.15), z: face.brow ?? 0, w: 0.7 + 0.25 * joy });
  // Wide open for a yawn or a laugh, the shape of the inside of his mouth joins the paint. It stays
  // short, or it sticks out under his muzzle.
  if (gape < 0.62) mouth.scale.setScalar(0.001);
  else mouth.scale.set(0.9, Math.min(1, gape) * 0.8, 0.8);
  mouth.position.z = mouth.userData.home.z - Math.max(0, Math.min(1, gape) - 0.6) * 0.03 * unit;
}

/** One for each Pip: his own face. */
export function createFacePaint() {
  const uniforms = {
    uLid: { value: { x: 0, y: 0, z: 0, w: 0 } }, uMouth: { value: { x: 0.5, y: 0, z: 0, w: 0.75 } },
  };
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const home = REST.map((v) => f(v * SIZE)).join(', ');
    const unit = f(HEAD_SCALE * SIZE);
    const centre = HEAD_CENTRE.map(f).join(', ');
    // Which vertices are his eyes: those that hang on the bones `lids` and `gaze`.
    const eye = ['lids', 'gaze'].map((name) => `abs( skinIndex.x - ${f(NAMES.indexOf(name))} ) < 0.5`).join(' || ');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vFace;\nvarying float vEye;\n${lid}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
\tvFace = ( position - vec3( ${home} ) ) / ${unit} + vec3( ${centre} );
\tvEye = ( ${eye} ) ? 1.0 : 0.0;
\tif ( vEye > 0.5 && uLid.y + uLid.z > 0.5 ) {
\t\t// Gone: drawn into one point inside his head, and the painted stroke or arc is seen.
\t\ttransformed = vec3( ${home} );
\t} else if ( vEye > 0.5 && uLid.x > 0.0 ) {
\t\tfloat over = max( 0.0, vFace.y - lidEdge( aside( vFace ) ) );
\t\tvFace.y -= over;
\t\ttransformed.y -= over * ${unit};
\t}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${lid}\n${glsl}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb = paintFace( diffuseColor.rgb );');
  };
  material.customProgramCacheKey = () => 'pip-face';
  // What is painted can be read, by a test or a tool: the eyes of the geometry do not show a blink.
  material.userData.uniforms = uniforms;
  return { material, uniforms };
}
