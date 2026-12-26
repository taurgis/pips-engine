/**
 * @file The soft-toy look, taken from Pip's Pocket Forts (MIT, same author):
 * toon light in three steps and a thin teal ink line drawn as an inverted hull.
 *
 * Every material is shared by the whole game. Disposing one only frees its
 * program; Three.js builds it again when it is next drawn.
 */

import {
  BackSide, Color, MeshStandardMaterial, ShaderChunk, ShaderMaterial, Vector2, Vector4,
} from 'three';

/** The ground. */
const FLOOR = 0;

const INK_LINE = '#2e5a5f';

/** The light in three steps. */
export const RAMP = /* glsl */`
float toonRamp( const in float x ) {
	float a = smoothstep( 0.11, 0.21, x );
	float b = smoothstep( 0.53, 0.63, x );
	return 0.52 * a + 0.48 * b;
}
`;

const toonGlsl = /* glsl */`
#undef RE_Direct
#undef RE_IndirectDiffuse
#undef RE_IndirectSpecular
${RAMP}
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	reflectedLight.directDiffuse += toonRamp( dotNL ) * directLight.color * BRDF_Lambert( material.diffuseContribution );
	#ifdef PIP_TIN
	// One hard-edged streak with a faint halo, as on lacquered tin.
	float shine = dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) );
	reflectedLight.directSpecular += directLight.color * ( smoothstep( 0.955, 0.970, shine ) * 0.26 + smoothstep( 0.86, 1.0, shine ) * 0.02 );
	#endif
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
	float rim = smoothstep( 0.58, 0.92, 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ) );
	#ifdef PIP_BRASS
	// Polished brass mirrors a room: darker below, a pale warm strip above.
	float up = dot( reflect( - geometryViewDir, geometryNormal ), normalize( ( viewMatrix * vec4( -0.3, 1.0, 0.25, 0.0 ) ).xyz ) );
	reflectedLight.indirectDiffuse *= mix( 0.55, 1.05, smoothstep( -0.35, 0.25, up ) );
	reflectedLight.indirectSpecular += vec3( 1.0, 0.83, 0.42 ) * smoothstep( 0.52, 0.62, up ) * ( 1.0 - 0.75 * smoothstep( 0.80, 0.9, up ) ) * 0.42;
	#endif
	#ifdef PIP_TIN
	// The rim of tin keeps more of the toy's own colour.
	reflectedLight.indirectDiffuse += ( material.diffuseContribution * 0.7 + vec3( 0.05, 0.07, 0.1 ) ) * rim * 0.45;
	#else
	reflectedLight.indirectDiffuse += ( material.diffuseContribution * 0.35 + vec3( 0.10, 0.14, 0.2 ) ) * rim * 0.45;
	#endif
}

// No RE_IndirectSpecular: a toy mirrors no sky. Three.js then leaves that step out, and
// a change of its arguments cannot break this light.
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;

let installed = false;

/** Swaps the light model of every MeshStandardMaterial. Call before the first draw. */
export function installToonShading() {
  if (installed) return;
  const chunk = ShaderChunk.lights_physical_pars_fragment;
  // Only a first look for the name this light replaces; whether it compiles, `npm run draw` tells.
  if (typeof chunk !== 'string' || !chunk.includes('#define RE_Direct')) {
    console.warn('Toon shading skipped: the Three.js light chunk has changed');
    return;
  }
  ShaderChunk.lights_physical_pars_fragment = chunk + toonGlsl;
  installed = true;
}

/**
 * The matt material that everything starts from. With `finish`, a part of the toon
 * light for lacquered tin or polished brass, in a program of its own.
 *
 * @param {'tin'|'brass'} [finish]
 */
export function soft(finish) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  if (finish) material.defines.PIP_TIN = '';
  if (finish === 'brass') material.defines.PIP_BRASS = '';
  return material;
}

/** Vertex colours only: the scenery, Pip and every part that keeps its own colour. */
export const plainMaterial = soft();

/**
 * Vertex colours times a colour per instance, as far as the `tint` of a vertex
 * says: 1 takes the item's colour, 0 keeps its own, in between is a lighter shade.
 * Needs the attributes `tint` and (per instance) `instanceTint`.
 */
export const tintedMaterial = soft();
tintedMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float tint;\nattribute vec3 instanceTint;')
    .replace('#include <color_vertex>', '#include <color_vertex>\n\tvColor.rgb *= mix( vec3( 1.0 ), instanceTint, tint );');
};
tintedMaterial.customProgramCacheKey = () => 'pip-tint';

/**
 * Back faces pushed out along `inkNormal` (geo.js), or along the normal for a
 * shape that has none. Works on plain, instanced and skinned meshes.
 *
 * What stands on `foot` or higher keeps its line above `floor`, or the line
 * would sink into what it stands on. Both are heights in the model's own space.
 */
export function inkMaterial(thickness, { foot, floor }) {
  return new ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness }, uInk: { value: new Color(INK_LINE) },
      uFoot: { value: foot - 0.001 }, uFloor: { value: floor + 0.004 },
    },
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec3 inkNormal;
      uniform float uThickness;
      uniform float uFoot;
      uniform float uFloor;
      void main() {
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        // Not normalised: at a hard edge it is longer than one.
        transformed += ( dot( inkNormal, inkNormal ) > 0.5 ? inkNormal : normalize( normal ) ) * uThickness;
        #include <skinning_vertex>
        if ( position.y >= uFoot ) transformed.y = max( transformed.y, uFloor );
        #include <project_vertex>
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uInk;
      void main() {
        gl_FragColor = vec4( uInk, 1.0 );
        #include <colorspace_fragment>
      }
    `,
    side: BackSide,
    toneMapped: false,
  });
}

/**
 * The paint of the scenery behind a board, which can step back: with `sceneryMist`
 * above 0 it takes the colour of a mist, outside the rectangle of the board. At 0 it
 * looks exactly as `plainMaterial`. Figures never wear it.
 */
export const sceneryMaterial = soft();
sceneryMaterial.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, sceneryMist);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
uniform vec4 uMist;
uniform vec4 uMistBox;
uniform vec2 uMistFade;`)
    .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
	if ( uMist.a > 0.0 || uMistFade.y > 0.0 ) {
		vec2 away = max( uMistBox.xy - gl_FragCoord.xy, gl_FragCoord.xy - uMistBox.zw );
		float out_ = smoothstep( 0.0, uMistFade.x, max( away.x, away.y ) );
		gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( dot( gl_FragColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) ), uMistFade.y * out_ );
		gl_FragColor.rgb = mix( gl_FragColor.rgb, uMist.rgb, uMist.a * out_ );
	}`);
};
sceneryMaterial.customProgramCacheKey = () => 'pip-scenery';

/** What `sceneryMaterial` reads; `setMist` writes it. */
export const sceneryMist = {
  uMist: { value: new Vector4(1, 1, 1, 0) },
  uMistBox: { value: new Vector4(0, 0, 0, 0) },
  uMistFade: { value: new Vector2(1, 0) },
};

/**
 * @param {Object} [mist] without it, or at `strength` and `grey` 0, the scenery is as it is
 * @param {string} [mist.color] what the scenery goes towards, as it shows on the screen
 * @param {number} [mist.strength] 0 to 1
 * @param {number} [mist.grey] how much of its colour it loses, 0 to 1
 * @param {number[]} [mist.box] the board, `[left, bottom, right, top]` in pixels of the drawing
 *   buffer, which stays as it is; without it, everything goes
 * @param {number} [mist.soft] pixels over which the mist comes up outside the box
 */
export function setMist({ color = '#ffffff', strength = 0, grey = 0, box = [0, 0, 0, 0], soft: fade = 1 } = {}) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255);
  sceneryMist.uMist.value.set(r, g, b, strength);
  sceneryMist.uMistBox.value.fromArray(box);
  sceneryMist.uMistFade.value.set(Math.max(1, fade), grey);
}

/** Around figures and Pip. The engine hides it on Battery saver. */
export const actorInk = inkMaterial(0.022, { foot: 0, floor: 0 });
/** Around the scenery. The engine hides it below High. */
export const sceneInk = inkMaterial(0.022, { foot: FLOOR, floor: FLOOR + 0.045 });
