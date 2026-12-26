/**
 * Puts a curve in place. All renderers of a page then use it.
 *
 * @param {string} curve
 * @returns {import('three').ToneMapping} what `renderer.toneMapping` gets: our curve,
 *   or the plain film curve if Three.js changed or another curve is in place already
 */
export function toneCurve(curve: string): any;
/** A curve is GLSL with one function `vec3 CustomToneMapping( vec3 color )`. */
export const FILM: "\nvec3 CustomToneMapping( vec3 color ) {\n\tvec3 film = ACESFilmicToneMapping( color );\n\tfloat light = dot( film, vec3( 0.2126, 0.7152, 0.0722 ) );\n\tfilm = max( vec3( 0.0 ), mix( vec3( light ), film, 1.16 ) );\n\tfilm *= mix( vec3( 0.94, 0.96, 1.07 ), vec3( 1.0 ), smoothstep( 0.0, 0.26, light ) );\n\treturn clamp( film, 0.0, 1.0 );\n}\n";
