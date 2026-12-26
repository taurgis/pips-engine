/** @file Trial: what hangs loose on any animal follows on a spring, over the numbers of its pose. Exact steps, so 30 and 60 Hz move alike. */
const STEP = 1 / 60;
/** beat, damping, and what pushes it: up speed, forward speed, own body's pitch speed; most away from the pose. */
export const LOOSE = {
  earBack: [3.4, 0.24, 0.30, 0.10, 0.10, 0.6], earL: [3.0, 0.22, 0.10, 0.04, 0, 0.35], earR: [3.3, 0.22, 0.10, 0.04, 0, 0.35],
  tailPitch: [2.6, 0.26, -0.28, 0, -0.2, 0.5], tailYaw: [2.1, 0.3, 0, 0, 0, 0.5],
  bend: [2.3, 0.28, -0.22, 0, -0.1, 0.4], curl: [2.0, 0.26, -0.3, 0, -0.1, 0.5],
  headPitch: [3.6, 0.5, 0.05, 0, 0.05, 0.14], headDrop: [4, 0.4, 0.012, 0, 0, 0.03], squash: [4.6, 0.3, -0.05, 0, 0, 0.1],
};
export function createLoose(names) {
  const keys = Object.keys(LOOSE).filter((k) => k in names);
  const off = {}, speed = {}, last = {};
  for (const k of keys) { off[k] = 0; speed[k] = 0; last[k] = null; }
  let left = 0, was = null;
  return {
    kick() { const k = { earBack: 5, earL: 4, earR: -2, squash: 1.6, headPitch: 1.2, tailPitch: 5, bend: 4 }; for (const n of keys) speed[n] += k[n] ?? 0; },
    /** Lays the springs over `s`. `body`: y, along, pitch of the whole animal now. */
    step(s, body, dt, calm) {
      if (!calm && dt <= 0) { for (const k of keys) s[k] += off[k]; return; }
      if (calm) { for (const k of keys) { off[k] = speed[k] = 0; last[k] = s[k]; } was = null; return; }
      const v = was && dt > 0 ? { y: (body.y - was.y) / dt, z: (body.z - was.z) / dt, p: (body.p - was.p) / dt } : { y: 0, z: 0, p: 0 };
      if (Math.abs(v.y) > 8 || Math.abs(v.z) > 12) v.y = v.z = v.p = 0;
      was = { ...body };
      left += dt;
      const n = Math.floor(left / STEP); left -= n * STEP;
      for (const k of keys) {
        const [beat, damp, up, on, pitch, most] = LOOSE[k];
        const moved = last[k] === null ? 0 : (s[k] - last[k]);
        last[k] = s[k];
        off[k] = Math.max(-most, Math.min(most, off[k] - moved * 0.7)); // it lags behind what the pose asks
        const to = Math.max(-most, Math.min(most, up * v.y + on * v.z + pitch * v.p));
        const w = beat * 2 * Math.PI, wd = w * Math.sqrt(1 - damp * damp), decay = Math.exp(-damp * w * STEP), c = Math.cos(wd * STEP), q = Math.sin(wd * STEP);
        for (let i = 0; i < n; i++) {
          const x = off[k] - to, b = (speed[k] + damp * w * x) / wd;
          off[k] = to + decay * (x * c + b * q);
          speed[k] = decay * ((b * wd - damp * w * x) * c - (x * wd + damp * w * b) * q);
        }
        s[k] += Math.max(-most, Math.min(most, off[k]));
      }
    },
  };
}
