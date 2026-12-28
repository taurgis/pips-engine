/**
 * @param {() => { save: any, keep(patch: Object): void, store(): void }} state the game's state, once it is there
 * @param {ReturnType<typeof import('../platform/play-limits.js').createPlayLimits>} [limits] what the game counts
 */
export function createPlayTime(state: () => {
    save: any;
    keep(patch: any): void;
    store(): void;
}, limits?: ReturnType<typeof import("../platform/play-limits.js").createPlayLimits>): {
    store: () => void;
    /**
     * @param {number} dt seconds that a level was open
     * @returns {boolean} true the one time that today's limit is passed
     */
    add(dt: number): boolean;
    /**
     * Count a finished level (in a game of days, a day).
     * @returns {'limit'|'break'|null} what follows it
     */
    done(): "limit" | "break" | null;
};
