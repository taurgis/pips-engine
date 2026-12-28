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
export function progressOf({ size, partOf, isOpen, nextLevel }: {
    size: number;
    partOf: (id: number) => number;
    isOpen: (id: number, solved: number[]) => boolean;
    nextLevel: (solved: number[], live: number) => number;
}): {
    /** Where the child is: the first level that waits, or null when every live level is solved.
     *  @param {{ id: number }[]} levels @param {number[]} solved @returns {number | null} */
    waitingLevel: (levels: {
        id: number;
    }[], solved: number[]) => number | null;
    /**
     * The live parts, in playing order.
     * @template {LiveLevel} L
     * @param {L[]} levels in playing order @param {number[]} solved
     * @returns {(Part & { place: L['place'] })[]}
     */
    partsOf<L extends LiveLevel>(levels: L[], solved: number[]): (Part & {
        place: L["place"];
    })[];
};
/**
 * Parts that follow each other in one place make one stretch of the way.
 * @template {Part} P
 * @param {P[]} parts
 * @returns {{ place: P['place'], parts: P[] }[]}
 */
export function stretches<P extends Part>(parts: P[]): {
    place: P["place"];
    parts: P[];
}[];
export type Slot = {
    id: number;
    state: "done" | "open" | "ahead";
};
/**
 * `from` and `to`: its first and last level. `reached`: something of it can be
 * played. `finished`: all of it is there and solved.
 */
export type Part = {
    part: number;
    place: string;
    from: number;
    to: number;
    slots: Slot[];
    reached: boolean;
    finished: boolean;
};
export type LiveLevel = {
    id: number;
    place: string;
};
