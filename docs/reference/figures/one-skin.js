/** @file Trial: the balls of an animal joined to one soft skin, with weights that bend. In a build this is made ahead. */
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Vector3 } from 'three';
import { cone, onto, smin, surface } from '../../../tools/pip-fox/field.mjs';
import { simplify } from '../../../tools/pip-fox/simplify.mjs';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const euler = new Euler();
function field({ c, r, rot, cone: two }) {
  if (two) return cone(...two);
  const inv = new Matrix4().makeRotationFromEuler(euler.set(...(rot ?? [0, 0, 0]))).invert().elements;
  return (x, y, z) => {
    const [dx, dy, dz] = [x - c[0], y - c[1], z - c[2]];
    const px = inv[0] * dx + inv[4] * dy + inv[8] * dz, py = inv[1] * dx + inv[5] * dy + inv[9] * dz, pz = inv[2] * dx + inv[6] * dy + inv[10] * dz;
    const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
    const k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
    return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  };
}
const AS_IS = /^(eyes|nose|earL|earR|ball)$/;
export const joins = (part) => part.shape.userData.soft && !AS_IS.test(part.joint) && (part.line || /rump|leg/.test(part.joint));

/** `list`: parts with `shape.userData.soft` ({ c, r, rot, colour, masks } or { cone, colour }) and their joint. */
export function oneSkin(list, names, { most = 1300, k = 0.045, cell = 0.0135 } = {}) {
  const soft = list.map(({ joint, shape }) => ({ bone: names.indexOf(joint), joint, d: field(shape.userData.soft), s: shape.userData.soft }));
  const kOf = (j) => (/^paw/.test(j) ? 0.018 : /^leg/.test(j) ? 0.034 : /^tail/.test(j) ? 0.05 : k);
  const whole = (x, y, z) => { let d = 1e9; for (const p of soft) d = smin(d, p.d(x, y, z), kOf(p.joint)); return d; };
  const mesh = surface(whole, [-0.4, -0.03, -0.62], [0.4, 0.95, 0.52], cell);
  onto(whole, mesh.points, cell * 0.25);
  const near = mesh.points.map(() => new Set());
  for (const f of mesh.faces) for (const a of f) for (const b of f) if (a !== b) near[a].add(b);
  const own = mesh.points.map((p) => {
    const d = soft.map((q) => q.d(...p));
    const min = Math.min(...d);
    return d.map((v) => Math.exp(-(v - min) / 0.012));
  });
  let table = own.map((w) => { const m = new Map(); const sum = w.reduce((a, b) => a + b); w.forEach((v, i) => { if (v / sum > 0.004) m.set(soft[i].bone, (m.get(soft[i].bone) ?? 0) + v / sum); }); return m; });
  for (let pass = 0; pass < 8; pass++) {
    table = table.map((mine, i) => {
      const w = new Map();
      for (const [b, x] of mine) w.set(b, x * 0.4);
      for (const n of near[i]) for (const [b, x] of table[n]) w.set(b, (w.get(b) ?? 0) + (x * 0.6) / near[i].size);
      return w;
    });
  }
  const paint = (p, w) => {
    const c = [0, 0, 0]; const sum = w.reduce((a, b) => a + b);
    soft.forEach(({ s }, i) => {
      if (w[i] / sum < 0.01) return;
      const col = new Color(s.colour);
      for (const m of s.masks ?? []) { const much = m.w(...p, 0, 0, 1); if (much > 0) col.lerp(new Color(m.color), Math.min(1, much)); }
      c[0] += col.r * w[i] / sum; c[1] += col.g * w[i] / sum; c[2] += col.b * w[i] / sum;
    });
    return c;
  };
  const colours = mesh.points.map((p, i) => paint(p, own[i]));
  const small = simplify({ points: mesh.points, faces: mesh.faces, colours, weights: table }, most);
  const n = small.points.length;
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(small.points.flat()), 3));
  g.setIndex(small.faces.flat());
  g.computeVertexNormals();
  const color = new Float32Array(n * 3); const index = new Uint16Array(n * 4); const weight = new Float32Array(n * 4);
  small.points.forEach((p, i) => {
    const w = soft.map((q) => q.d(...p)); const min = Math.min(...w);
    const c = paint(p, w.map((v) => Math.exp(-(v - min) / 0.009)));
    const shade = 0.80 + 0.20 * clamp01(0.5 * (p[1] / 0.6) + 0.5 * (g.attributes.normal.getY(i) * 0.5 + 0.5) + 0.25);
    c.forEach((v, a) => { color[i * 3 + a] = v * shade; });
    const top = [...small.weights[i]].sort((a, b) => b[1] - a[1]).slice(0, 4); const sum = top.reduce((a, b) => a + b[1], 0);
    top.forEach(([b, v], q) => { index[i * 4 + q] = b; weight[i * 4 + q] = v / sum; });
  });
  g.setAttribute('color', new BufferAttribute(color, 3));
  g.setAttribute('tint', new BufferAttribute(new Float32Array(n), 1));
  g.setAttribute('skinIndex', new BufferAttribute(index, 4)); g.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  g.setAttribute('eye', new BufferAttribute(new Float32Array(n * 3), 3));
  return g;
}
