/**
 * Put the `bones` bones of chain `name` on a way, evenly from its root (`s` 0)
 * to its tip (`s` 1). Every bone keeps its front towards the viewer, so that a
 * flat part never twists.
 *
 * @param {Record<string, any>} bone
 * @param {string} name
 * @param {number} bones
 * @param {(s: number) => number[]} place where the way is at `s`
 * @param {(s: number, p: number[]) => [number, number]} girth how thick there, and how flat, 0 to 1
 */
export function layChain(bone: Record<string, any>, name: string, bones: number, place: (s: number) => number[], girth: (s: number, p: number[]) => [number, number]): void;
