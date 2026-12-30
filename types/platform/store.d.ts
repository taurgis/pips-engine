/** FNV-1a. It notices a half-written or damaged save; it is not for security. */
export function checksum(text: any): string;
/**
 * `key`: the save; the backup is `<key>.backup`. `game`: in every copy and part of its checksum, so that
 * a copy of another Pip game is refused. Null: a save without the name of its game. `sanitize`: any value
 * in, a complete and safe save out. `fresh`: the fields that starting again empties, made anew each time.
 * `beforeEnvelopes`: whether a text without a checksum is an old save of this game. `forCopy`: what is
 * left out of the copy that an adult keeps.
 *
 * For a save that is large or that a newer version may have written, all off unless given. `pack` and
 * `unpack`: the data as it stands in the text, and back. `longest` and `shorten`: a text of more
 * characters is written again after `shorten(save, over)`, which takes something out of `save` and says
 * whether there was anything left to take. `keepNewer`: a save with a higher version is never written
 * over. `remember`: so many texts are not opened twice.
 *
 * @template {Record<string, any>} S
 * @param {{ key: string, game: string|null, version?: number, sanitize: (input: unknown) => S,
 *   fresh: () => Partial<S>, beforeEnvelopes?: (parsed: any) => boolean, forCopy?: (save: S) => S,
 *   storage?: () => Storage, pack?: (save: S) => object, unpack?: (data: any) => object,
 *   longest?: number, shorten?: (save: S, over: number) => boolean, keepNewer?: boolean,
 *   remember?: number }} options
 */
export function createStore<S extends Record<string, any>>({ key, game, version, sanitize, fresh, beforeEnvelopes, forCopy, storage, pack, unpack, longest, shorten, keepNewer, remember, }: {
    key: string;
    game: string | null;
    version?: number;
    sanitize: (input: unknown) => S;
    fresh: () => Partial<S>;
    beforeEnvelopes?: (parsed: any) => boolean;
    forCopy?: (save: S) => S;
    storage?: () => Storage;
    pack?: (save: S) => object;
    unpack?: (data: any) => object;
    longest?: number;
    shorten?: (save: S, over: number) => boolean;
    keepNewer?: boolean;
    remember?: number;
}): {
    loadStore: () => S;
    saveStore: (next: S) => boolean;
    newerSave: () => any;
    /**
     * What is under the save's key right now, which another tab may have written.
     *
     * @returns {{ text: string|null, save: S|null }} the text, to notice a change, and what it says;
     *   `save` is null when it cannot be trusted
     */
    readStored(): {
        text: string | null;
        save: S | null;
    };
    /** Call `onWrite` when another tab may have stored a save. @param {() => void} onWrite */
    watchStore(onWrite: () => void): void;
    /** What the save and its backup say, each null when it cannot be trusted. @returns {(S|null)[]} */
    readBoth: () => (S | null)[];
    /**
     * False when this browser does not keep the progress: the last write failed, a write fails now, or a
     * newer save is in the way. The write puts back what is there, so it changes nothing. With no save
     * under the key it stores what `loadStore()` gives: an empty one there would hide the backup.
     */
    storageWorks(): boolean;
    /** Text that an adult can keep, and give to `importSave()` later. @param {S} [next] */
    exportSave: (next?: S) => string;
    /**
     * Crash reports need a yes on this device, so an import never switches them on. Nor does it give back
     * the time that was played today: what this device counted today stays.
     *
     * @param {string} text
     * @returns {{ status: 'ok', save: S } | { status: 'invalid'|'storage_failed', save?: undefined }}
     *   `invalid`: the text is not a copy of this game. `storage_failed`: it is, but it could not be
     *   stored, so nothing changes
     */
    importSave(text: string): {
        status: "ok";
        save: S;
    } | {
        status: "invalid" | "storage_failed";
        save?: undefined;
    };
    /** Progress is gone; the grown-up's choices and today's play time stay. @param {S} current @returns {S} */
    resetProgress(current: S): S;
};
