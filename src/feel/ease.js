/** @file How a passage between two levels moves: each takes a time from 0 to 1, and stays inside it. */

/** @param {number} k */
export const clamp = (k) => Math.min(1, Math.max(0, k));
/** Flat at both ends, gently. @param {number} k */
export const smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
/** Starts slowly, as something that leaves. @param {number} k */
export const rise = (k) => clamp(k) ** 3;
/** Ends slowly, as something that arrives. @param {number} k */
export const settle = (k) => 1 - (1 - clamp(k)) ** 3;
/** Starts and ends slowly. @param {number} k */
export const glide = (k) => { const c = clamp(k); return c < 0.5 ? 4 * c * c * c : 1 - (2 - 2 * c) ** 3 / 2; };
