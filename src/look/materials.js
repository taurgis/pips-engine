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
import { RICH_END } from './rich-glsl.js';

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
#ifdef PIP_SHADE
// How much of the sun reaches this pixel, cast shadows too (rich-light.js).
float pipLit = 0.0;
#endif
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	reflectedLight.directDiffuse += toonRamp( dotNL ) * directLight.color * BRDF_Lambert( material.diffuseContribution );
	#ifdef PIP_SHADE
	// Full sun on a board gives about 0.3, so the lit side keeps a little of the cool too.
	pipLit += toonRamp( dotNL ) * dot( directLight.color, vec3( 0.3333 ) ) * 0.14;
	#endif
	#ifdef PIP_FRESH
	// Where light turns into shade a surface shows most of its own colour.
	vec3 turn = material.diffuseContribution;
	float band = smoothstep( 0.0, 0.2, dotNL ) * ( 1.0 - smoothstep( 0.35, 0.7, dotNL ) );
	reflectedLight.directDiffuse += band * 0.55 * directLight.color * RECIPROCAL_PI * ( turn - vec3( dot( turn, vec3( 0.2126, 0.7152, 0.0722 ) ) ) );
	#endif
	#ifdef PIP_TIN
	// One hard-edged streak with a faint halo, as on lacquered tin.
	float shine = dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) );
	reflectedLight.directSpecular += directLight.color * ( smoothstep( 0.955, 0.970, shine ) * 0.26 + smoothstep( 0.86, 1.0, shine ) * 0.02 );
	#endif
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	#ifdef PIP_FRESH
	// The side in the shade is a deeper version of its own colour, not a grey one.
	vec3 own = material.diffuseContribution;
	reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * 1.08 * max( vec3( 0.0 ), mix( vec3( dot( own, vec3( 0.2126, 0.7152, 0.0722 ) ) ), own, 1.35 ) );
	#else
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
	#endif
	float rim = smoothstep( 0.58, 0.92, 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ) );
	#ifdef PIP_RIM
	// The narrow rim below takes the place of this broad one.
	rim *= pipBroad;
	#endif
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
${RICH_END}}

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

let fresh = false;

/**
 * Fresher colours: the turn into shade and the side in the shade keep the figure's
 * own colour (LK3). For the whole page, and only programs made after it: call it
 * before the first draw. Without it the light is as it was.
 */
export function installFreshShade() {
  installToonShading();
  if (fresh || !installed) return;
  ShaderChunk.lights_physical_pars_fragment = `#define PIP_FRESH\n${ShaderChunk.lights_physical_pars_fragment}`;
  fresh = true;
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
 *
 * With `uOwn` at 1 the line takes its hue from the figure, `uDark` in luminance,
 * with a third of `uInk`. `uBack` moves the line away in depth only, so that it
 * shows round a figure and not in its folds. `line.js` sets these.
 */
export function inkMaterial(thickness, { foot, floor }) {
  const material = new ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness }, uInk: { value: new Color(INK_LINE) },
      uFoot: { value: foot - 0.001 }, uFloor: { value: floor + 0.004 },
      uOwn: { value: 0 }, uDark: { value: 0.055 }, uBack: { value: 0 },
    },
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec3 inkNormal;
      attribute vec3 color;
      attribute float tint;
      attribute vec3 instanceTint;
      uniform float uThickness;
      uniform float uFoot;
      uniform float uFloor;
      uniform float uBack;
      varying vec3 vOwn;
      void main() {
        // The colour of the figure here, as tintedMaterial and an instance colour give it.
        vOwn = color * mix( vec3( 1.0 ), instanceTint, tint );
        #ifdef USE_INSTANCING_COLOR
          vOwn = color * instanceColor.rgb;
        #endif
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        // Not normalised: at a hard edge it is longer than one.
        transformed += ( dot( inkNormal, inkNormal ) > 0.5 ? inkNormal : normalize( normal ) ) * uThickness;
        #include <skinning_vertex>
        if ( position.y >= uFoot ) transformed.y = max( transformed.y, uFloor );
        #include <project_vertex>
        if ( uBack > 0.0 ) {
          vec4 behind = projectionMatrix * vec4( mvPosition.xy, mvPosition.z - uBack, 1.0 );
          gl_Position.z = behind.z * gl_Position.w / behind.w;
        }
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uInk;
      uniform float uOwn;
      uniform float uDark;
      varying vec3 vOwn;
      void main() {
        vec3 line = uInk;
        if ( uOwn > 0.0 ) {
          const vec3 LUMA = vec3( 0.2126, 0.7152, 0.0722 );
          vec3 rich = max( vec3( 0.0 ), mix( vec3( dot( vOwn, LUMA ) ), vOwn, 1.5 ) );
          rich *= uDark / max( dot( rich, LUMA ), 0.02 );
          line = mix( uInk, mix( min( rich, vec3( 0.6 ) ), uInk * 0.55, 0.3 ), uOwn );
        }
        gl_FragColor = vec4( line, 1.0 );
        #include <colorspace_fragment>
      }
    `,
    side: BackSide,
    toneMapped: false,
  });
  // A shape without these keeps its own colour alone.
  Object.assign(material.defaultAttributeValues, { tint: [0], instanceTint: [1, 1, 1] });
  return material;
}

/** Names of their own: they go in front of a shader that was written elsewhere. */
const MIST_PARS = /* glsl */`
uniform vec4 uMist;
uniform vec4 uMistBox;
uniform vec2 uMistFade;
`;
const MIST = /* glsl */`
	if ( uMist.a > 0.0 || uMistFade.y > 0.0 ) {
		vec2 mistAway = max( uMistBox.xy - gl_FragCoord.xy, gl_FragCoord.xy - uMistBox.zw );
		// Round at the corners, so that no square shows on plain water or grass.
		float mistOut = smoothstep( 0.0, uMistFade.x, length( max( mistAway, 0.0 ) ) );
		gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( dot( gl_FragColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) ), uMistFade.y * mistOut );
		gl_FragColor.rgb = mix( gl_FragColor.rgb, uMist.rgb, uMist.a * mistOut );
	}
`;

/** @type {WeakSet<object>} */
const misted = new WeakSet();

/**
 * Lets a material of the scenery step back with the surroundings (`setMist`, or the
 * `mist` of an engine's `setPlace`): outside the rectangle of the board it goes
 * towards the mist's colour. Without a mist it looks as before. For scenery only:
 * a figure that wears it fades with the trees. Changes the material and returns it.
 *
 * @template {import('three').Material} M
 * @param {M} material
 * @returns {M}
 */
export function withMist(material) {
  if (misted.has(material)) return material;
  misted.add(material);
  const before = material.onBeforeCompile;
  const own = Object.prototype.hasOwnProperty.call(material, 'customProgramCacheKey') ? material.customProgramCacheKey : null;
  material.onBeforeCompile = function onBeforeCompile(shader, renderer) {
    before.call(this, shader, renderer);
    Object.assign(shader.uniforms, sceneryMist);
    const code = '#include <colorspace_fragment>';
    // A shader of a game's own may convert no colour: then at its end.
    const body = shader.fragmentShader.includes(code)
      ? shader.fragmentShader.replace(code, `${code}\n${MIST}`)
      : shader.fragmentShader.replace(/\}\s*$/, `${MIST}\n}`);
    shader.fragmentShader = MIST_PARS + body;
  };
  material.customProgramCacheKey = function customProgramCacheKey() {
    return `${own ? own.call(this) : before.toString()}|pip-mist`;
  };
  return material;
}

/** The paint of the scenery behind a board. Figures never wear it. */
export const sceneryMaterial = withMist(soft());

/** What a misted material reads; `setMist` writes it. */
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
