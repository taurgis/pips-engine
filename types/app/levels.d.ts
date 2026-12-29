/**
 * @template {{ readonly save: any, fresh(): boolean, change(patch: any): void, keep(patch: any): void, store(): void }} State
 * @param {State} state from `createState`
 * @param {Object} game
 * @param {(found: { part: number|null, moments: string[], feats: string[] }) => any} game.earn what solving brings:
 *   null, or what goes to `newest` (with `feat` for a new one)
 * @param {(solved: number[], levelId: number) => number|null} game.completed the part that the level finishes
 * @param {boolean} [game.skipSame] a half-played level that is the same as the stored one is not written again
 * @returns {State & {
 *   solved(levelId: number, moments?: string[]): { isNew: boolean, earned: any },
 *   keepHalfway(halfway: any): void,
 * }} the state itself, with these two on top
 */
export function createLevels<State extends {
    readonly save: any;
    fresh(): boolean;
    change(patch: any): void;
    keep(patch: any): void;
    store(): void;
}>(state: State, { earn, completed, skipSame }: {
    earn: (found: {
        part: number | null;
        moments: string[];
        feats: string[];
    }) => any;
    completed: (solved: number[], levelId: number) => number | null;
    skipSame?: boolean;
}): State & {
    solved(levelId: number, moments?: string[]): {
        isNew: boolean;
        earned: any;
    };
    keepHalfway(halfway: any): void;
};
