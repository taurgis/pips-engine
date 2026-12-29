/** A `localStorage` in memory that records which keys are touched, set as `window.localStorage`. */
export function fakeStore(entries = {}) {
  const map = new Map(Object.entries(entries));
  const listeners = new Map();
  const storage = {
    map,
    touched: new Set(),
    failWrites: false,
    blocked: false,
    listeners,
    getItem(key) {
      if (storage.blocked) throw new Error('SecurityError');
      storage.touched.add(key);
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (storage.blocked || storage.failWrites) throw new Error('QuotaExceededError');
      storage.touched.add(key);
      map.set(key, String(value));
    },
    removeItem() {
      throw new Error('the store never removes a key');
    },
    clear() {
      throw new Error('the store never clears storage');
    },
  };
  globalThis.window = /** @type {any} */ ({ localStorage: storage, addEventListener: (name, listener) => listeners.set(name, listener) });
  return storage;
}
