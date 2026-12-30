/** @file Every sum the parental gate can ask, so that a test can find the one on the screen. */

/** The kind, then from and to of the first number and of the second. */
const RANGES = [
  ['times', 6, 9, 6, 9],
  ['plus', 13, 58, 13, 58],
  // `hardChallenge`, for a game that asks the harder one.
  ['times', 13, 29, 6, 9],
];

/** @returns {import('../src/ui/base/parental-gate.js').GateChallenge[]} */
export function everySum() {
  const all = [];
  for (const [kind, fromA, toA, fromB, toB] of RANGES) {
    for (let a = fromA; a <= toA; a += 1) {
      for (let b = fromB; b <= toB; b += 1) all.push({ kind, a, b, answer: kind === 'times' ? a * b : a + b });
    }
  }
  return all;
}
