/**
 * @file Makes the one skin of an animal, ahead: not for a game to run. The
 * shapes that join (join.js) run into each other as soft solids, the surface of
 * that is taken and thinned to what a quality can afford, and each corner gets
 * the colour of the shape it lies on and follows the joints of the shapes near
 * it, smoothed over the join, so that a neck or a hip bends without a seam.
 *
 * A game runs it for its own animals and keeps what comes out beside them
 * (docs/how-to.md, "An animal of one piece"):
 * ```
 * writeFileSync('rabbit-skin.js', skinText(makeSkin(rabbit)));
 * ```
 */

import { dressing, joinedOf, strokes } from '../creatures/skin.js';
import {
  onto, slope, smin, surface,
} from './field.js';
import { skinStamp } from './join.js';
import { pack } from './pack.js';
import { simplify } from './simplify.js';
import { solid } from './solids.js';

/** The most triangles an animal may have in all, at each quality. */
export const CAPS = Object.freeze({ high: 1280, balanced: 690, saver: 390 });
/** A skin is never thinner than this, whatever else the animal wears. */
const LEAST = 120;
/** The size of a cell of the grid the surface is taken from. */
const CELL = 0.012;
/** How round two shapes run into each other, by the joint that comes: a leg and a thigh tighter, so that the
 *  skin does not swell past what measures the animal when it climbs. */
const round = (/** @type {string} */ joint) => (/^paw/.test(joint) ? 0.012 : /^leg/.test(joint) ? 0.018 : /^rump/.test(joint) ? 0.022 : joint === 'head' ? 0.03 : 0.038);
/** How fast a shape's share of a corner falls off with its distance: for the joints, and for the colour. */
const BEND = 0.008;
const HUE = 0.0035;
/** The colour of a corner that is kept falls off faster, so that a pale belly keeps a clear edge. */
const EDGED = 0.0018;
/** How much the edge of a colour counts when the surface is thinned, so that a pale belly keeps its edge. */
const EDGE = 0.008;
/** How far the ink line of a figure stands out, and how much of that is left in the tightest crease. */
const INK = 0.022;
const THIN = 0.3;
/** Times each corner takes over the joints of its neighbours. */
const SMOOTH = 3;

const shares = (/** @type {number[]} */ far, /** @type {number} */ fall) => {
  const least = Math.min(...far);
  const list = far.map((d) => Math.exp(-(d - least) / fall));
  const sum = list.reduce((a, b) => a + b, 0);
  return list.map((v) => v / sum);
};

/** The corners of the surface, each with its joints smoothed over its neighbours. */
function followers(mesh, solids, joints) {
  const near = mesh.points.map(() => new Set());
  for (const face of mesh.faces) for (const a of face) for (const b of face) if (a !== b) near[a].add(b);
  let table = mesh.points.map(([x, y, z]) => {
    const own = new Map();
    shares(solids.map((each) => each.distance(x, y, z)), BEND).forEach((share, i) => {
      if (share > 0.004) own.set(joints[i], (own.get(joints[i]) ?? 0) + share);
    });
    return own;
  });
  for (let pass = 0; pass < SMOOTH; pass += 1) {
    table = table.map((mine, i) => {
      const out = new Map();
      for (const [joint, share] of mine) out.set(joint, share * 0.4);
      for (const n of near[i]) for (const [joint, share] of table[n]) out.set(joint, (out.get(joint) ?? 0) + (share * 0.6) / near[i].size);
      return out;
    });
  }
  return table;
}

/** The colour of the skin at a point. */
function colourAt(point, solids, fall = HUE) {
  const far = solids.map((each) => each.distance(...point));
  const out = [0, 0, 0];
  shares(far, fall).forEach((share, i) => {
    if (share < 0.01) return;
    solids[i].colour(point).forEach((v, n) => { out[n] += v * share; });
  });
  return out;
}

/** The surface of the shapes that join, as fine as the grid. */
function surfaceOf(parts, solids) {
  const rounds = parts.map((part, i) => Math.min(round(part.joint), solids[i].small * 0.7));
  const field = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => {
    let d = 1;
    for (let i = 0; i < solids.length; i += 1) d = smin(d, solids[i].distance(x, y, z), rounds[i]);
    return d;
  };
  const low = ['x', 'y', 'z'].map((axis) => Math.min(...solids.map((each) => each.min[axis])) - 0.04);
  const high = ['x', 'y', 'z'].map((axis) => Math.max(...solids.map((each) => each.max[axis])) + 0.04);
  // A triangle of the thinned surface faces the way the surface does there: none is folded over.
  const keeps = (/** @type {number[][]} */ [a, b, c]) => {
    const u = b.map((v, i) => v - a[i]);
    const w = c.map((v, i) => v - a[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const middle = /** @type {[number, number, number]} */ ([0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3));
    const out = slope(field, middle, CELL / 2);
    return n[0] * out[0] + n[1] * out[1] + n[2] * out[2] > 0;
  };
  return { ...surface(field, low, high, CELL), keeps, field };
}

/** Each corner of a thinned surface eased towards its neighbours and set back on the surface, so that
 *  the triangles are even and none stands out as a splinter in the ink line. */
function eased(small, field) {
  const near = small.points.map(() => new Set());
  for (const face of small.faces) for (const a of face) for (const b of face) if (a !== b) near[a].add(b);
  for (let pass = 0; pass < 2; pass += 1) {
    const to = small.points.map((point, i) => point.map((v, n) => {
      let sum = 0;
      for (const other of near[i]) sum += small.points[other][n];
      return v + (sum / near[i].size - v) * 0.4;
    }));
    onto(field, to, CELL / 4);
    small.points = to;
  }
  return small;
}

/** A thinned surface as the numbers of a skin, the joints as numbers in `names`. */
function numbers(small, solids, names, field) {
  const count = small.points.length;
  const skin = {
    position: new Float32Array(small.points.flat()),
    normal: new Float32Array(small.points.flatMap((point) => {
      const way = slope(field, /** @type {[number, number, number]} */ (point), CELL);
      const long = Math.hypot(...way) || 1;
      const out = way.map((v) => v / long);
      // In a crease the ink line would come out through the other side: it is thinner there, and the
      // length of the normal says by how much.
      const room = field(...point.map((v, n) => v + out[n] * INK)) / INK;
      return out.map((v) => v * Math.max(THIN, Math.min(1, room)));
    })),
    color: new Float32Array(count * 3),
    joints: new Uint8Array(count * 4),
    weights: new Float32Array(count * 4),
    index: Uint16Array.from(small.faces.flat()),
  };
  small.points.forEach((point, i) => {
    skin.color.set(colourAt(point, solids, EDGED), i * 3);
    let top = [...small.weights[i]].sort((a, b) => b[1] - a[1]).slice(0, 4);
    // What is most of a paw is all of that paw, so that a foot that stands stays where it is.
    if (/^paw/.test(top[0][0])) top = [top[0]];
    const sum = top.reduce((all, [, share]) => all + share, 0);
    top.forEach(([joint, share], n) => {
      skin.joints[i * 4 + n] = names.indexOf(joint);
      skin.weights[i * 4 + n] = share / sum;
    });
  });
  return skin;
}

/**
 * @param {import('../creatures/animals.js').Kind & { apart?: RegExp }} kind
 * @param {{ high: number, balanced: number, saver: number }} [caps]
 */
export function makeSkin(kind, caps = CAPS) {
  const parts = joinedOf(kind, 'high');
  if (!parts.length) throw new Error(`${kind.name} has nothing that joins`);
  const solids = parts.map((part) => solid(part.shape));
  const names = [...new Set(parts.map((part) => part.joint))];
  const fine = surfaceOf(parts, solids);
  const table = followers(fine, solids, parts.map((part) => part.joint));
  const colours = fine.points.map((point) => colourAt(point, solids));
  const at = (/** @type {'high'|'balanced'} */ preset) => {
    const rest = dressing(kind, preset).flat().reduce((sum, { shape }) => sum + (shape.index ? shape.index.count : shape.attributes.position.count) / 3, 0);
    const most = Math.max(LEAST, caps[preset] - rest);
    let small = simplify({
      points: fine.points.map((p) => [...p]),
      faces: fine.faces.map((f) => [...f]),
      colours: colours.map((c) => [...c]),
      weights: table.map((w) => new Map(w)),
    }, most, EDGE, fine.keeps);
    // Where no more can go without a triangle folding over, the budget still holds: a fold or two goes.
    if (small.faces.length > most) {
      small = simplify({ ...small, colours: small.points.map((point) => colourAt(point, solids)) }, most, EDGE);
    }
    return pack(numbers(eased(small, fine.field), solids, names, fine.field));
  };
  return {
    of: skinStamp(parts), names, stroke: strokes(kind), high: at('high'), balanced: at('balanced'),
  };
}

/** The file that keeps a skin. @param {ReturnType<typeof makeSkin>} skin */
export function skinText(skin) {
  const set = (/** @type {Record<string, string>} */ packed) => Object.entries(packed).map(([key, text]) => `    ${key}: '${text}',`).join('\n');
  return `/** @file Made by a tool from the shapes of the animal (pips-engine \`skin/make.js\`): change nothing by hand. */

export default {
  of: '${skin.of}',
  names: [${skin.names.map((name) => `'${name}'`).join(', ')}],
  stroke: ${skin.stroke},
  high: {
${set(skin.high)}
  },
  balanced: {
${set(skin.balanced)}
  },
};
`;
}
