/**
 * Glues shapes that need no more work: flat ones, or ones that have their ink
 * directions already. Much the quicker way: `merge` of `look/geo.js` works those
 * out again for every point. Where only some have ink directions, the others get
 * none. The parts are freed.
 *
 * @param {any[]} parts
 */
export function glue(parts: any[]): any;
