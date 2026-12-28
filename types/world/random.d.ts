/** @file Numbers that look like chance and are the same on every visit. */
/** Numbers from 0 up to 1, one after another, from a whole number (mulberry32). */
export function seeded(state: any): () => number;
/** Smooth noise from 0 to 1, one lump per unit. */
export function noise(x: any, z: any): number;
export function random(seed: any): () => number;
