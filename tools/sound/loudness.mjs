/**
 * How loud a take is. K-weighted as in ITU-R BS.1770, in LUFS; 10 lower sounds about half as loud.
 * "Small" is the same after a steep cut below 500 Hz, a rough stand-in for a phone speaker. Figures
 * say what is loud. Whether it sounds good, only an ear can tell.
 */
export const RATE = 48000;

/** One biquad over one channel: `[b0, b1, b2, a1, a2]`. */
function filter(input, [b0, b1, b2, a1, a2]) {
  const out = new Float64Array(input.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < input.length; i++) {
    const x = input[i];
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    out[i] = y;
  }
  return out;
}

/** The two filters of BS.1770 at 48 kHz. */
const K_WEIGHTING = [
  [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585],
  [1, -2, 1, -1.99004745483398, 0.99007225036621],
];

/** A fourth-order Butterworth high-pass as two biquads. */
function highpass(frequency) {
  const w = (2 * Math.PI * frequency) / RATE;
  const cos = Math.cos(w);
  return [0.5412, 1.3066].map((q) => {
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    return [(1 + cos) / 2 / a0, -(1 + cos) / a0, (1 + cos) / 2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
  });
}

const lufs = (power) => -0.691 + 10 * Math.log10(Math.max(power, 1e-12));
export const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Mean square of both channels together in every window of `seconds`, 10 ms apart. */
function windows(channels, seconds) {
  const length = channels[0].length;
  const sums = new Float64Array(length + 1);
  for (let i = 0; i < length; i++) sums[i + 1] = sums[i] + channels[0][i] ** 2 + channels[1][i] ** 2;
  const size = Math.round(seconds * RATE);
  const hop = RATE / 100;
  const out = [];
  for (let i = 0; i + size <= length; i += hop) out.push((sums[i + size] - sums[i]) / size);
  return out;
}

/** Gated loudness: blocks of 0.4 s every 0.1 s, silence and then quiet blocks left out. */
export function integrated(channels) {
  const blocks = windows(channels, 0.4).filter((_, i) => i % 10 === 0).filter((p) => lufs(p) > -70);
  if (!blocks.length) return -Infinity;
  const gate = lufs(mean(blocks)) - 10;
  return lufs(mean(blocks.filter((p) => lufs(p) > gate)));
}

/** The loudest 0.1 s. */
export const punch = (channels) => lufs(Math.max(...windows(channels, 0.1)));
export const weigh = (channels) => channels.map((channel) => K_WEIGHTING.reduce(filter, channel));
export const smallSpeaker = (channels) => weigh(channels.map((channel) => highpass(500).reduce(filter, channel)));
