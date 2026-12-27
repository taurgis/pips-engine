/**
 * @param {{ head?: number, eyes?: number }} [look] how much larger its head is, and how much larger again its white eyes are
 * @returns {import('../animals.js').Extra}
 */
export function bedtimeFace({ head, eyes }?: {
    head?: number;
    eyes?: number;
}): import("../animals.js").Extra;
