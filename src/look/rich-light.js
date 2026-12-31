/**
 * @file A richer light for the toon materials, off until a game asks for it, in
 * three parts that are each their own: a coloured shade, a darker foot with the
 * ground's colour thrown back up, and a narrow rim of the sky.
 *
 * `installRichLight` gives it to every toon material of the page, with the numbers
 * built into the shader. `createRichLight` gives it to chosen materials, for a
 * game with one screen that wears it and others that do not: its numbers can
 * change later. A material that wears one takes its numbers over the page's.
 */

import { Color, ShaderChunk, Vector3, Vector4 } from 'three';
import { installToonShading } from './materials.js';

/**
 * @typedef {Object} RichLight each part is off until it is given; `{}` is that part with its own numbers
 * @property {{ cool?: string, warm?: string, k?: number, gain?: number, sun?: number }} [shade] the side in
 *   the shade goes towards `cool` (times `gain`), the side in the sun towards `warm` (times `sun`); `k` is
 *   how much of both, 0 to 1. On faces no more than 0.6, or skin turns purple.
 * @property {{ bounce?: string, floor?: number, high?: number, dark?: number, mix?: number }} [ground] within
 *   `high` above `floor` (world units) the light drops to `dark`, and `mix` of `bounce` comes back up
 * @property {{ sky?: string, k?: number, from?: number, to?: number, wash?: number }} [rim] a rim of `sky`
 *   where a surface turns away, between `from` and `to`, in place of the broad one; `wash` of it also on
 *   what looks up
 */

const DEFAULTS = Object.freeze({
  shade: { cool: '#a99be6', warm: '#fff0d8', k: 1, gain: 1.6, sun: 1.16 },
  ground: { bounce: '#7fbf4f', floor: 0, high: 0.45, dark: 0.62, mix: 0.22 },
  rim: { sky: '#bfe6ff', k: 0.5, from: 0.62, to: 0.8, wash: 0 },
});

const WHITE = new Vector3(1, 1, 1);

/** A part's colour times `amount`, towards white by `1 - k`. */
function towards(hex, amount, k) {
  const c = new Color(hex);
  return new Vector3(c.r * amount, c.g * amount, c.b * amount).lerp(WHITE, 1 - k);
}

const times = (hex, amount) => towards(hex, amount, 1);

/**
 * The numbers a shader reads, per part. A part that is not shown leaves the light as it is.
 *
 * @param {RichLight} look
 * @param {boolean|{ shade?: boolean, ground?: boolean, rim?: boolean }} [shown]
 * @returns {{ define: string, values: Record<string, Vector3|Vector4|number> }[]}
 */
export function richNumbers(look, shown = true) {
  const is = (part) => (typeof shown === 'boolean' ? shown : shown[part] !== false);
  const parts = [];
  if (look.shade) {
    const p = { ...DEFAULTS.shade, ...look.shade };
    const on = is('shade');
    parts.push({ define: 'PIP_SHADE', values: {
      pipCool: on ? towards(p.cool, p.gain, p.k) : WHITE.clone(),
      pipWarm: on ? towards(p.warm, p.sun, p.k) : WHITE.clone(),
    } });
  }
  if (look.ground) {
    const p = { ...DEFAULTS.ground, ...look.ground };
    const on = is('ground');
    parts.push({ define: 'PIP_GROUND', values: {
      pipBounce: times(p.bounce, 1),
      pipGround: new Vector4(p.floor, p.high, on ? p.dark : 1, on ? p.mix : 0),
    } });
  }
  if (look.rim) {
    const p = { ...DEFAULTS.rim, ...look.rim };
    const on = is('rim');
    parts.push({ define: 'PIP_RIM', values: {
      pipSky: times(p.sky, on ? p.k : 0),
      pipEdge: new Vector3(p.from, p.to, p.wash),
      pipBroad: on ? 0 : 1,
    } });
  }
  return parts;
}

const typeOf = (value) => (typeof value === 'number' ? 'float' : `vec${value.isVector4 ? 4 : 3}`);
const number = (x) => (Number.isInteger(x) ? `${x}.0` : String(Number(x.toFixed(5))));
const constant = (value) => (typeof value === 'number' ? number(value) : `${typeOf(value)}( ${value.toArray().map(number).join(', ')} )`);

let installed = false;

/**
 * For every toon material of the page, and only programs made after it: call it
 * once, before the first draw.
 *
 * @param {RichLight} look
 */
export function installRichLight(look) {
  installToonShading();
  if (installed) return;
  const code = richNumbers(look).map(({ define, values }) => `#ifndef ${define}\n#define ${define}\n${Object.entries(values)
    .map(([name, value]) => `const ${typeOf(value)} ${name} = ${constant(value)};`).join('\n')}\n#endif\n`).join('');
  if (!code) return;
  ShaderChunk.lights_physical_pars_fragment = code + ShaderChunk.lights_physical_pars_fragment;
  installed = true;
}

/**
 * The same light for chosen materials only. `wear` takes a material or an object,
 * whose toon materials all wear it then; call it before they are first drawn.
 * With `renderer`, only the programs of that renderer get the light, so a
 * material that two screens share stays as it was on the other one.
 *
 * @param {RichLight} look
 * @param {{ renderer?: object }} [options]
 */
export function createRichLight(look, { renderer } = {}) {
  installToonShading();
  let numbers = look;
  /** @type {Parameters<typeof richNumbers>[1]} */
  let shown = true;
  /** @type {Record<string, { value: any }>} shared by all who wear it */
  const uniforms = {};
  const defines = [];
  const lines = [];
  for (const { define, values } of richNumbers(numbers)) {
    defines.push(`#define ${define}\n`);
    for (const [name, value] of Object.entries(values)) {
      uniforms[name] = { value };
      lines.push(`uniform ${typeOf(value)} ${name};\n`);
    }
  }
  const head = defines.join('') + lines.join('');
  const key = `|pip-rich ${defines.length}${Object.keys(uniforms).join('')}`;
  const worn = new WeakSet();

  function write() {
    for (const { values } of richNumbers(numbers, shown)) {
      for (const [name, value] of Object.entries(values)) {
        if (typeof value === 'number') uniforms[name].value = value;
        else uniforms[name].value.copy(value);
      }
    }
  }

  function dress(material) {
    if (!material?.isMeshStandardMaterial || worn.has(material) || !head) return;
    worn.add(material);
    const before = material.onBeforeCompile;
    const own = Object.prototype.hasOwnProperty.call(material, 'customProgramCacheKey') ? material.customProgramCacheKey : null;
    material.onBeforeCompile = function onBeforeCompile(shader, drawer) {
      before.call(this, shader, drawer);
      if (renderer && drawer !== renderer) return;
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = head + shader.fragmentShader;
    };
    material.customProgramCacheKey = function customProgramCacheKey() {
      return `${own ? own.call(this) : before.toString()}${key}`;
    };
    material.needsUpdate = true;
  }

  return {
    /** @template T @param {T} target a material, or an object and what is in it @returns {T} */
    wear(target) {
      const node = /** @type {any} */ (target);
      if (node.isMaterial) dress(node);
      else node.traverse((child) => [child.material].flat().forEach(dress));
      return target;
    },
    /**
     * False, or a part set to false, leaves those who wear it as they were there, without a new shader.
     * @param {Parameters<typeof richNumbers>[1]} next
     */
    show(next) {
      shown = next;
      write();
    },
    /** New numbers for parts it already has, such as a floor that moved with the screen. @param {RichLight} next */
    change(next) {
      numbers = {
        shade: numbers.shade && { ...numbers.shade, ...next.shade },
        ground: numbers.ground && { ...numbers.ground, ...next.ground },
        rim: numbers.rim && { ...numbers.rim, ...next.rim },
      };
      write();
    },
  };
}
