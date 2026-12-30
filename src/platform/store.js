/**
 * @file The save of a Pip game: one key with a backup copy. The only file here that touches browser
 * storage. What differs between the games is an argument.
 *
 * The other Pip games live on the same origin: only the key and its backup are ever read or written,
 * and storage is never cleared.
 *
 * Every byte of an old save stays valid, and a new one is what an older version of the game wrote:
 * the order of the fields is part of the checksum, and that order is the order in which `sanitize`
 * makes them.
 *
 * A page of before an update may still be open. It does not know the fields that the new version added,
 * and writes them back as they stood, after its own.
 */
import { localDay } from './play-time.js';
import { isObject } from './save-fields.js';

/** FNV-1a. It notices a half-written or damaged save; it is not for security. */
export function checksum(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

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
export function createStore({
  key, game, version = 1, sanitize, fresh, beforeEnvelopes = () => false, forCopy = (save) => save,
  storage = () => window.localStorage, pack = (save) => save, unpack = (data) => data,
  longest = Infinity, shorten = () => false, keepNewer = false, remember = 0,
}) {
  const backupKey = `${key}.backup`;
  /** A save that could not be written, so that export still holds this visit's progress. */
  let unwritten = null;
  const seal = (data) => checksum(game === null ? JSON.stringify(data) : `${game}:${JSON.stringify(data)}`);

  /** The last texts that were read or written, with what they say and how it stands in them. */
  const opened = new Map();

  function note(text, found) {
    if (!remember) return;
    if (opened.size >= remember) opened.delete(opened.keys().next().value);
    opened.set(text, found);
  }

  /** The fields of `stored` that this version of the game does not know: a newer one wrote them. */
  function unknown(stored, data) {
    const has = (object, name) => Object.prototype.hasOwnProperty.call(object, name);
    const extra = Object.keys(stored).filter((name) => !has(data, name));
    if (!extra.length) return null;
    try {
      // What it understands is not unknown, also when this save leaves it out.
      const known = pack(sanitize(unpack(stored)));
      return Object.fromEntries(extra.filter((name) => !has(known, name)).map((name) => [name, stored[name]]));
    } catch {
      return null;
    }
  }

  /** @param {any} save @param {any} [before] the data of the text that this one replaces */
  function envelope(save, before) {
    const clean = sanitize(save);
    for (;;) {
      const packed = pack(clean);
      const data = before ? { ...packed, ...unknown(before, packed) } : packed;
      const text = JSON.stringify({ ...(game !== null && { game }), version, checksum: seal(data), data });
      if (text.length <= longest || !shorten(clean, text.length - longest)) {
        note(text, { data: clean, newer: false, stored: data });
        return text;
      }
    }
  }

  /** @returns {{ data: any, newer: boolean, stored?: any }} `data` null: the text cannot be trusted */
  function judge(text) {
    const nothing = { data: null, newer: false };
    try {
      const parsed = JSON.parse(text);
      if (!isObject(parsed)) return nothing;
      if (keepNewer && parsed.game === (game ?? undefined) && parsed.version > version) return { data: null, newer: true };
      if (!('checksum' in parsed)) return beforeEnvelopes(parsed) ? { data: parsed, newer: false } : nothing;
      if (game !== null && parsed.game !== game) return nothing;
      if (parsed.version !== version || !isObject(parsed.data) || parsed.checksum !== seal(parsed.data)) return nothing;
      return { data: unpack(parsed.data), newer: false, stored: parsed.data };
    } catch {
      return nothing;
    }
  }

  function open(text) {
    if (typeof text !== 'string' || text === '') return { data: null, newer: false };
    const known = opened.get(text);
    if (known) return known;
    const found = judge(text);
    note(text, found);
    return found;
  }

  /** @returns {S|null} null when the text cannot be trusted */
  function parse(text) {
    const { data } = open(text);
    try {
      return data ? sanitize(data) : null;
    } catch {
      // What the game cannot make sense of counts as damaged, so that the backup is read.
      return null;
    }
  }

  function read(name) {
    try {
      return storage().getItem(name);
    } catch {
      return null;
    }
  }

  /** The save, else the backup, else a fresh one. Never throws and never writes. */
  const loadStore = () => parse(read(key)) ?? parse(read(backupKey)) ?? sanitize({});

  /** A newer version of the game saved here, so this one only reads. Only with `keepNewer`. */
  const newerSave = () => open(read(key)).newer;

  /**
   * The previous save becomes the backup, but only when it is sound, so a damaged save never replaces
   * a good backup.
   *
   * @param {S} next
   * @returns {boolean} false when it was not stored: the browser would not, or a newer save is there
   */
  function saveStore(next) {
    let previous = null;
    try {
      previous = storage().getItem(key);
    } catch {
      unwritten = next;
      return false;
    }
    if (open(previous).newer) {
      unwritten = next;
      return false;
    }
    const sound = Boolean(parse(previous));
    const text = envelope(next, open(sound ? previous : read(backupKey)).stored);
    try {
      if (sound) {
        try {
          storage().setItem(backupKey, previous);
        } catch {
          // No room for the backup: the save itself matters more.
        }
      }
      storage().setItem(key, text);
      unwritten = null;
      return true;
    } catch {
      unwritten = next;
      return false;
    }
  }

  return {
    loadStore,
    saveStore,
    newerSave,
    /**
     * What is under the save's key right now, which another tab may have written.
     *
     * @returns {{ text: string|null, save: S|null }} the text, to notice a change, and what it says;
     *   `save` is null when it cannot be trusted
     */
    readStored() {
      const text = read(key);
      return { text, save: parse(text) };
    },
    /** Call `onWrite` when another tab may have stored a save. @param {() => void} onWrite */
    watchStore(onWrite) {
      window.addEventListener('storage', (event) => {
        if (event.key === key) onWrite();
      });
      // A page that comes back from the browser's page cache heard nothing while away.
      window.addEventListener('pageshow', (event) => {
        if (event.persisted) onWrite();
      });
    },
    /** What the save and its backup say, each null when it cannot be trusted. @returns {(S|null)[]} */
    readBoth: () => [parse(read(key)), parse(read(backupKey))],
    /**
     * False when this browser does not keep the progress: the last write failed, a write fails now, or a
     * newer save is in the way. The write puts back what is there, so it changes nothing. With no save
     * under the key it stores what `loadStore()` gives: an empty one there would hide the backup.
     */
    storageWorks() {
      if (unwritten || newerSave()) return false;
      try {
        storage().setItem(key, storage().getItem(key) ?? envelope(loadStore(), open(read(backupKey)).stored));
        return true;
      } catch {
        return false;
      }
    },
    /** Text that an adult can keep, and give to `importSave()` later. @param {S} [next] */
    exportSave: (next = unwritten ?? loadStore()) => envelope(forCopy(next)),
    /**
     * Crash reports need a yes on this device, so an import never switches them on. Nor does it give back
     * the time that was played today: what this device counted today stays.
     *
     * @param {string} text
     * @returns {{ status: 'ok', save: S } | { status: 'invalid'|'storage_failed', save?: undefined }}
     *   `invalid`: the text is not a copy of this game. `storage_failed`: it is, but it could not be
     *   stored, so nothing changes
     */
    importSave(text) {
      const imported = parse(text);
      if (!imported) return { status: 'invalid' };
      const current = loadStore();
      const next = /** @type {any} */ ({ ...imported, crashReports: imported.crashReports && current.crashReports });
      if (current.playToday?.day === localDay()) next.playToday = current.playToday;
      const before = unwritten;
      if (saveStore(next)) return { status: 'ok', save: next };
      // The copy that was refused is not this visit's progress.
      unwritten = before;
      return { status: 'storage_failed' };
    },
    /** Progress is gone; the grown-up's choices and today's play time stay. @param {S} current @returns {S} */
    resetProgress(current) {
      const next = /** @type {any} */ ({ ...current, ...fresh() });
      // A day that is over is progress too: without its date the page for grown-ups no longer shows it.
      if (next.playLog && next.playToday?.day !== localDay()) next.playToday = { ...next.playToday, day: '' };
      saveStore(next);
      return next;
    },
  };
}
