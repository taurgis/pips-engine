/**
 * What a map shows, worked out from the live levels and the solved level
 * numbers. No DOM.
 */

/** `open`: not solved and can be played. `ahead`: not yet. */
/** @typedef {{ id: number, state: 'done'|'open'|'ahead' }} Slot */
/**
 * `from` and `to`: its first and last level. `reached`: something of it can be
 * played. `finished`: all of it is there and solved.
 * @typedef {{ part: number, place: string, from: number, to: number, slots: Slot[], reached: boolean, finished: boolean }} Part
 */
/** @typedef {{ id: number, place: string }} LiveLevel */

/**
 * @param {Object} campaign the rules of the game's own journey
 * @param {number} campaign.size how many levels a part has
 * @param {(id: number) => number} campaign.partOf
 * @param {(id: number, solved: number[]) => boolean} campaign.isOpen
 * @param {(solved: number[], live: number) => number} campaign.nextLevel
 */
export function progressOf({ size, partOf, isOpen, nextLevel }) {
  return {
    /** Where the child is: the first level that waits, or null when every live level is solved.
     *  @param {{ id: number }[]} levels @param {number[]} solved @returns {number | null} */
    waitingLevel: (levels, solved) => (levels.every((level) => solved.includes(level.id)) ? null : nextLevel(solved, levels.length)),

    /**
     * The live parts, in playing order.
     * @template {LiveLevel} L
     * @param {L[]} levels in playing order @param {number[]} solved
     * @returns {(Part & { place: L['place'] })[]}
     */
    partsOf(levels, solved) {
      const done = new Set(solved);
      const parts = new Map();
      for (const { id, place } of levels) {
        const part = partOf(id);
        if (!parts.has(part)) parts.set(part, { part, place, from: (part - 1) * size + 1, to: part * size, slots: [] });
        let state = 'ahead';
        if (done.has(id)) state = 'done';
        else if (isOpen(id, solved)) state = 'open';
        parts.get(part).slots.push({ id, state });
      }
      return [...parts.values()].map((part) => ({
        ...part,
        reached: part.slots.some((slot) => slot.state !== 'ahead'),
        finished: part.slots.length === size && part.slots.every((slot) => slot.state === 'done'),
      }));
    },
  };
}

/**
 * Parts that follow each other in one place make one stretch of the way.
 * @template {Part} P
 * @param {P[]} parts
 * @returns {{ place: P['place'], parts: P[] }[]}
 */
export function stretches(parts) {
  const found = [];
  for (const part of parts) {
    const last = found.at(-1);
    if (last?.place === part.place) last.parts.push(part);
    else found.push({ place: part.place, parts: [part] });
  }
  return found;
}
