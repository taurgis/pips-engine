/**
 * @file The save of a Pip game: one key with a backup copy. What differs between the games is an
 * argument. Trial for package D2 (docs/sharing.md): the same bytes as the five games' own store.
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
 * @template S
 * @param {{ key: string, game: string|null, version?: number, sanitize(input: unknown): S, fresh(): Partial<S>,
 *   beforeEnvelopes?: (parsed: any) => boolean, forCopy?: (save: S) => S, storage?: () => Storage }} options
 */
export function createStore({
  key, game, version = 1, sanitize, fresh, beforeEnvelopes = () => false, forCopy = (save) => save,
  storage = () => window.localStorage,
}) {
  const backupKey = `${key}.backup`;
  let unwritten = null;
  const seal = (data) => checksum(game === null ? JSON.stringify(data) : `${game}:${JSON.stringify(data)}`);

  function envelope(save) {
    const data = sanitize(save);
    return JSON.stringify({ ...(game !== null && { game }), version, checksum: seal(data), data });
  }

  function parse(text) {
    if (typeof text !== 'string' || text === '') return null;
    try {
      const parsed = JSON.parse(text);
      if (!isObject(parsed)) return null;
      if (!('checksum' in parsed)) return beforeEnvelopes(parsed) ? sanitize(parsed) : null;
      if (game !== null && parsed.game !== game) return null;
      if (parsed.version !== version || !isObject(parsed.data)) return null;
      return parsed.checksum === seal(parsed.data) ? sanitize(parsed.data) : null;
    } catch {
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

  const load = () => parse(read(key)) ?? parse(read(backupKey)) ?? sanitize({});

  function save(next) {
    const text = envelope(next);
    try {
      const previous = storage().getItem(key);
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
    saveStore: save,
    storageWorks() {
      if (unwritten) return false;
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
