/**
 * Puts other code in place of Three.js' soft lookup. It reads `shadowCoord`,
 * `shadowMap`, `shadowRadius` and `texelSize` and sets `shadow`. Call before the
 * first draw, once.
 *
 * @param {string} glsl
 * @returns {boolean} false when Three.js has changed; then nothing was done
 */
export function replaceShadowLookup(glsl: string): boolean;
