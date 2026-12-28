/**
 * @param {Object} deps
 * @param {{ ahead?(place: any, level?: any): Iterable<() => unknown> | undefined }} deps.board
 * @param {readonly AheadLevel[]} deps.levels
 * @param {(name: any) => any} deps.placeFor the kit of a place
 * @param {(plan: () => Iterable<() => unknown>) => void} [deps.run] a test passes its own, so that it needs no page
 */
export function createPlaceAhead({ board, levels, placeFor, run }: {
    board: {
        ahead?(place: any, level?: any): Iterable<() => unknown> | undefined;
    };
    levels: readonly AheadLevel[];
    placeFor: (name: any) => any;
    run?: (plan: () => Iterable<() => unknown>) => void;
}): {
    places: (here: string, ids: readonly (number | null)[]) => Generator<() => unknown, void, any>;
    /**
     * Make ready now, one small step at a time, what the next level needs: its
     * place and what stands on its board. One level only: the
     * board holds one level ahead, and a second would push it out.
     * @param {AheadLevel} now @param {number} next
     */
    ready(now: AheadLevel, next: number): void;
    /** For the map: only the places. A child picks any level there.
     * @param {string} here @param {readonly (number|null)[]} ids */
    map(here: string, ids: readonly (number | null)[]): void;
};
export type AheadLevel = {
    id: number;
    place: string;
};
