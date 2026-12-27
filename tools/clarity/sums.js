/**
 * The two sums of the clarity report (docs/research/clarity.md), on pixels: how
 * much of the edge of the figures reaches 3:1 against what lies behind it, and how
 * much of what stands out in the picture lies on a figure, in colour and in grey.
 * Plain arrays and no DOM: the page of a game runs it, and so do the tests.
 */

/** sRGB bytes of RGBA pixels as linear light, one array a channel. */
export function linear(rgba, count) {
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) lut[i] = i <= 10 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4;
  const out = [new Float32Array(count), new Float32Array(count), new Float32Array(count)];
  for (let i = 0; i < count; i++) for (let c = 0; c < 3; c++) out[c][i] = lut[rgba[i * 4 + c]];
  return out;
}

const luminance = ([r, g, b]) => r.map((v, i) => 0.2126 * v + 0.7152 * g[i] + 0.0722 * b[i]);

/** The mean over a square of `2r + 1` round each pixel; past the picture, its edge goes on. */
export function box(a, width, height, r) {
  const n = 2 * r + 1;
  const half = new Float32Array(a.length);
  const out = new Float32Array(a.length);
  const pass = (from, to, lines, length, start, step) => {
    for (let line = 0; line < lines; line++) {
      const first = start(line);
      const at = (i) => from[first + Math.min(length - 1, Math.max(0, i)) * step];
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += at(i);
      for (let i = 0; i < length; i++) {
        to[first + i * step] = sum / n;
        sum += at(i + r + 1) - at(i - r);
      }
    }
  };
  pass(a, half, height, width, (y) => y * width, 1);
  pass(half, out, width, height, (x) => x, width);
  return out;
}

/** Where two pictures differ by more than a hair: what one of them has that the other has not. */
export function changed(a, b) {
  const mask = new Float32Array(a.length / 4);
  for (let i = 0; i < mask.length; i++) {
    for (let c = 0; c < 3; c++) if (Math.abs(a[i * 4 + c] - b[i * 4 + c]) > 10) mask[i] = 1;
  }
  return mask;
}

/** A mask grown (`over` near 0) or shrunk (`over` near 1) by `r` pixels. */
const spread = (mask, w, h, r, over) => box(mask, w, h, r).map((v) => (v > over ? 1 : 0));
export const grow = (mask, w, h, r) => spread(mask, w, h, r, 1e-4);
export const shrink = (mask, w, h, r) => spread(mask, w, h, r, 1 - 1e-4);

const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The mean of `y` over the pixels of `mask` near each pixel; -1 where there are none. */
function near(y, mask, w, h, r) {
  const weight = box(mask, w, h, r);
  return box(y.map((v, i) => v * mask[i]), w, h, r).map((v, i) => (weight[i] > 1e-4 ? v / weight[i] : -1));
}

/**
 * The share of the edge of the figures that reaches 3:1, by their fill or by their line.
 * @param {Float32Array} with_ luminance of the picture @param {Float32Array} behind the same without the figures
 * @param {Float32Array} figures mask
 */
export function edgeShare(with_, behind, figures, w, h) {
  const inner = shrink(figures, w, h, 1);
  const fill = near(with_, shrink(figures, w, h, 3), w, h, 6);
  const line = near(with_, figures.map((v, i) => v * (1 - inner[i])), w, h, 2);
  const ring = grow(figures, w, h, 2).map((v, i) => v * (1 - figures[i]));
  const ground = near(behind, ring, w, h, 2);
  let all = 0;
  let clear = 0;
  for (let i = 0; i < ring.length; i++) {
    if (!ring[i] || fill[i] < 0 || ground[i] < 0) continue;
    all++;
    const best = Math.max(contrast(fill[i], ground[i]), line[i] < 0 ? 0 : contrast(line[i], ground[i]));
    if (best >= 3) clear++;
  }
  return all ? clear / all : 0;
}

/** CIE Lab of linear light. */
function lab([r, g, b]) {
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const out = [new Float32Array(r.length), new Float32Array(r.length), new Float32Array(r.length)];
  for (let i = 0; i < r.length; i++) {
    const x = f((0.4124 * r[i] + 0.3576 * g[i] + 0.1805 * b[i]) / 0.9505);
    const y = f(0.2126 * r[i] + 0.7152 * g[i] + 0.0722 * b[i]);
    const z = f((0.0193 * r[i] + 0.1192 * g[i] + 0.9505 * b[i]) / 1.089);
    out[0][i] = 116 * y - 16;
    out[1][i] = 500 * (x - y);
    out[2][i] = 200 * (y - z);
  }
  return out;
}

/**
 * How much each pixel differs from what is round it, on four scales.
 * @param {Float32Array[]} rgb linear @param {boolean} grey lightness only
 */
export function salience(rgb, w, h, grey) {
  const y = grey ? luminance(rgb) : null;
  const channels = grey ? [lab([y, y, y])[0]] : lab(rgb);
  const out = new Float32Array(w * h);
  const twice = (a, r) => box(box(a, w, h, r), w, h, r);
  for (const r of [2, 4, 8, 16]) {
    for (const channel of channels) {
      const close = twice(channel, r);
      const wide = twice(channel, r * 4);
      for (let i = 0; i < out.length; i++) out[i] += Math.abs(close[i] - wide[i]);
    }
  }
  return out;
}

/** Of the twentieth of the picture that stands out most, the share that lies on `mask`. */
export function topShare(salient, mask) {
  const least = Float32Array.from(salient).sort()[Math.floor(salient.length * 0.95)];
  let all = 0;
  let on = 0;
  for (let i = 0; i < salient.length; i++) {
    if (salient[i] < least) continue;
    all++;
    if (mask[i]) on++;
  }
  return all ? on / all : 0;
}

/**
 * Both sums for one picture, from four of them: `full`, `bare` (no figures, Pip
 * stays), `noPip`, all RGBA bytes of `w` by `h`. In per cent.
 */
export function measure({ full, bare, noPip, width: w, height: h }) {
  const figures = changed(full, bare);
  const pip = changed(full, noPip);
  const rgb = linear(full, w * h);
  const behind = luminance(linear(bare, w * h));
  const on = grow(figures, w, h, 4).map((v, i) => v * (1 - pip[i]));
  const percent = (v) => Math.round(v * 1000) / 10;
  return {
    edge: percent(edgeShare(luminance(rgb), behind, figures, w, h)),
    top: percent(topShare(salience(rgb, w, h, false), on)),
    grey: percent(topShare(salience(rgb, w, h, true), on)),
    fill: percent(figures.reduce((sum, v) => sum + v, 0) / figures.length),
  };
}
