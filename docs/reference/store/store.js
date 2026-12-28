/**
 * @file The save of a Pip game: one key with a backup copy. What differs between the games is an
 * argument. Trial for package D2 (docs/sharing.md): the same bytes as the own store of the five puzzle games and of Sunfair.
 */

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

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
 * `game` null: a save without the name of its game, as Wind-Ups has it. `fresh`: the fields that
 * starting again empties, made anew each time. `beforeEnvelopes`: whether a text without a checksum is an old save of
 * this game. `forCopy`: what is left out of the copy that an adult keeps.
 *
 * For a save that is large or that a newer version may have written, all off unless given. `pack` and `unpack`: the
 * data as it stands in the text, and back. `longest` and `shorten`: a text of more characters is written again after
 * `shorten(data, over)`, which takes something out of `data` and says whether there was anything left to take.
 * `keepNewer`: a save with a higher version is never written over. `remember`: so many texts are not opened twice.
 *
 * @template S
 * @param {{ key: string, game: string|null, version?: number, sanitize(input: unknown): S, fresh(): Partial<S>,
 *   beforeEnvelopes?: (parsed: any) => boolean, forCopy?: (save: S) => S, storage?: () => Storage,
 *   pack?: (save: S) => object, unpack?: (data: any) => object, longest?: number, shorten?: (save: S, over: number) => boolean,
 *   keepNewer?: boolean, remember?: number }} options
 */
export function createStore({
  key, game, version = 1, sanitize, fresh, beforeEnvelopes = () => false, forCopy = (save) => save,
  storage = () => window.localStorage, pack = (save) => save, unpack = (data) => data,
  longest = Infinity, shorten = () => false, keepNewer = false, remember = 0,
}) {
  const backupKey = `${key}.backup`;
  let unwritten = null;
  const seal = (data) => checksum(game === null ? JSON.stringify(data) : `${game}:${JSON.stringify(data)}`);

  /** The last texts that were read or written, with what they say. */
  const opened = new Map();

  function note(text, found) {
    if (!remember) return;
    if (opened.size >= remember) opened.delete(opened.keys().next().value);
    opened.set(text, found);
  }

  function envelope(save) {
    const clean = sanitize(save);
    for (;;) {
      const data = pack(clean);
      const text = JSON.stringify({ ...(game !== null && { game }), version, checksum: seal(data), data });
      if (text.length <= longest || !shorten(clean, text.length - longest)) {
        note(text, { data: clean, newer: false });
        return text;
      }
    }
  }

  /** @returns {{ data: any, newer: boolean }} `data` null: the text cannot be trusted */
  function judge(text) {
    const nothing = { data: null, newer: false };
    try {
      const parsed = JSON.parse(text);
      if (!isObject(parsed)) return nothing;
      if (keepNewer && parsed.game === (game ?? undefined) && parsed.version > version) return { data: null, newer: true };
      if (!('checksum' in parsed)) return beforeEnvelopes(parsed) ? { data: parsed, newer: false } : nothing;
      if (game !== null && parsed.game !== game) return nothing;
      if (parsed.version !== version || !isObject(parsed.data) || parsed.checksum !== seal(parsed.data)) return nothing;
      return { data: unpack(parsed.data), newer: false };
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

  function parse(text) {
    const { data } = open(text);
    return data ? sanitize(data) : null;
  }

  function read(name) {
    try {
      return storage().getItem(name);
    } catch {
      return null;
    }
  }

  const load = () => parse(read(key)) ?? parse(read(backupKey)) ?? sanitize({});

  /** A newer version of the game saved here, so this one only reads. */
  const newerSave = () => open(read(key)).newer;

  function save(next) {
    const text = envelope(next);
    try {
      const previous = storage().getItem(key);
      if (open(previous).newer) {
        unwritten = next;
        return false;
      }
      if (parse(previous)) {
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
    loadStore: load,
    readStored() {
      const text = read(key);
      return { text, save: parse(text) };
    },
    watchStore(onWrite) {
      window.addEventListener('storage', (event) => {
        if (event.key === key) onWrite();
      });
      window.addEventListener('pageshow', (event) => {
        if (event.persisted) onWrite();
      });
    },
    /** What the save and its backup say, each null when it cannot be trusted. */
    readBoth: () => [parse(read(key)), parse(read(backupKey))],
    newerSave,
    saveStore: save,
    storageWorks() {
      if (unwritten || newerSave()) return false;
      try {
        storage().setItem(key, storage().getItem(key) ?? envelope(load()));
        return true;
      } catch {
        return false;
      }
    },
    exportSave: (next = unwritten ?? load()) => envelope(forCopy(next)),
    importSave(text) {
      const imported = parse(text);
      if (!imported) return { status: 'invalid' };
      const next = { ...imported, crashReports: imported.crashReports && load().crashReports };
      const before = unwritten;
      if (save(next)) return { status: 'ok', save: next };
      unwritten = before;
      return { status: 'storage_failed' };
    },
    resetProgress(current) {
      const next = { ...current, ...fresh() };
      save(next);
      return next;
    },
  };
}
