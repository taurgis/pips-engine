/**
 * @file The numbers of a skin as short text, and back: a position in steps of a
 * ten-thousandth, the way the surface faces there as three bytes, a colour as
 * the root of each of its three (so that the dark ones keep their steps), up to
 * four joints and weights for each corner.
 */

export const STEP = 1 / 10000;

/** @typedef {{ p: string, n: string, c: string, j: string, w: string, i: string }} Packed */
/**
 * `joints` are numbers in the list of names that comes with the skin.
 * @typedef {{ position: Float32Array, normal: Float32Array, color: Float32Array, joints: Uint8Array, weights: Float32Array, index: Uint16Array }} Skin
 */

/** @param {Uint8Array} bytes */
const toText = (bytes) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
const toBytes = (/** @type {string} */ text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
const bytesOf = (/** @type {Int16Array|Uint16Array} */ numbers) => new Uint8Array(numbers.buffer);

/** @param {Skin} skin @returns {Packed} */
export function pack({
  position, normal, color, joints, weights, index,
}) {
  return {
    p: toText(bytesOf(Int16Array.from(position, (v) => Math.round(v / STEP)))),
    n: toText(new Uint8Array(Int8Array.from(normal, (v) => Math.round(v * 127)).buffer)),
    c: toText(Uint8Array.from(color, (v) => Math.round(Math.sqrt(Math.max(0, Math.min(1, v))) * 255))),
    j: toText(joints),
    w: toText(Uint8Array.from(weights, (v) => Math.round(v * 255))),
    i: toText(bytesOf(index)),
  };
}

/** @param {Packed} packed @returns {Skin} */
export function unpack({
  p, n, c, j, w, i,
}) {
  const whole = new Int16Array(toBytes(p).buffer);
  const weights = Float32Array.from(toBytes(w), (v) => v / 255);
  // Rounded to bytes, four weights may miss 1 by a little: the first takes it.
  for (let at = 0; at < weights.length; at += 4) weights[at] = 1 - weights[at + 1] - weights[at + 2] - weights[at + 3];
  return {
    position: Float32Array.from(whole, (v) => v * STEP),
    normal: Float32Array.from(new Int8Array(toBytes(n).buffer), (v) => v / 127),
    color: Float32Array.from(toBytes(c), (v) => (v / 255) ** 2),
    joints: toBytes(j),
    weights,
    index: new Uint16Array(toBytes(i).buffer),
  };
}
