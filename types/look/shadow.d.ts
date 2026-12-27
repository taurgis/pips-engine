/**
 * Puts other code in place of Three.js' soft lookup. It reads `shadowCoord`,
 * `shadowMap`, `shadowRadius` and `texelSize` and sets `shadow`. Call before the
 * first draw, once.
 *
 * @param {string} glsl
 * @returns {boolean} false when Three.js has changed; then nothing was done
 */
export function replaceShadowLookup(glsl: string): boolean;
/** Swaps the soft lookup of every shadow that is drawn after it. Call before the first draw. */
export function installSoftShadow(): void;
/** The same soft edge from four fixed places: no sines, no grain. */
export const FOUR_PLACES: "\nvec2 o = texelSize * shadowRadius * 0.75;\nshadow = (\n\ttexture( shadowMap, vec3( shadowCoord.xy + vec2( -o.x, -o.y * 0.4 ), shadowCoord.z ) ) +\n\ttexture( shadowMap, vec3( shadowCoord.xy + vec2( o.x * 0.4, -o.y ), shadowCoord.z ) ) +\n\ttexture( shadowMap, vec3( shadowCoord.xy + vec2( o.x, o.y * 0.4 ), shadowCoord.z ) ) +\n\ttexture( shadowMap, vec3( shadowCoord.xy + vec2( -o.x * 0.4, o.y ), shadowCoord.z ) )\n) * 0.25;\n";
