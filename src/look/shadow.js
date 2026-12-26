/**
 * @file The one place where the engine changes how Three.js looks into the shadow
 * map. It changes nothing by itself: a cheaper lookup is put in here later.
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
