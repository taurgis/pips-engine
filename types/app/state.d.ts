/**
 * @file The save as it is now, and what has to hear about a change. Another tab may store it too: its save is taken
 * over, never written over. It knows nothing of levels or islands: a game lays its own on top (`levels.js`).
 */
/**
 * @template {Record<string, any>} S
 * @param {Object} game
 * @param {Object} game.store what the game's `platform/store.js` gives
 * @param {() => S} game.store.loadStore
 * @param {() => { text: string|null, save: S|null }} game.store.readStored
 * @param {(save: S) => boolean} game.store.saveStore
 * @param {(onWrite: () => void) => void} game.store.watchStore
 * @param {(base: S, ours: S, theirs: S) => S} game.merge two tabs (`merge.js`)
 * @param {(save: S, previous: S|null) => void} game.prefer the choices, for the page, the sound and the picture
 * @param {(save: () => S) => { apply(): void }} game.crash connects the crash reports to the save
 * @param {(save: S) => void} game.onApplied
 * @param {() => void} [game.onTakenOver] after `onApplied`, when another tab's save came in
 */
export function createState<S extends Record<string, any>>({ store, merge, prefer, crash: connect, onApplied, onTakenOver }: {
    store: {
        loadStore: () => S;
        readStored: () => {
            text: string | null;
            save: S | null;
        };
        saveStore: (save: S) => boolean;
        watchStore: (onWrite: () => void) => void;
    };
    merge: (base: S, ours: S, theirs: S) => S;
    prefer: (save: S, previous: S | null) => void;
    crash: (save: () => S) => {
        apply(): void;
    };
    onApplied: (save: S) => void;
    onTakenOver?: () => void;
}): {
    readonly save: S;
    apply: () => void;
    fresh: () => boolean;
    /** Store these fields and apply them at once. @param {Partial<S>} patch */
    change(patch: Partial<S>): void;
    /** Hold these fields until `store()`: for what changes often and shows nowhere by itself. @param {Partial<S>} patch */
    keep(patch: Partial<S>): void;
    /** Write what was kept, if anything. */
    store(): void;
    /** A save that the store has already written: reset or import. @param {S} next */
    replace(next: S): void;
};
