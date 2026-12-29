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
export function createState({ store, merge, prefer, crash: connect, onApplied, onTakenOver }) {
  let save = store.loadStore();
  /** What storage held when this tab last read or wrote it: the text, and the save. */
  let seen = store.readStored().text;
  let base = save;
  /** The save as the page, the sound and the picture last got it. */
  let applied = null;
  /** Something was kept that is not stored yet. */
  let unstored = false;
  const crash = connect(() => save);

  function apply() {
    prefer(save, applied);
    applied = save;
    crash.apply();
    onApplied(save);
  }

  /** Note what storage holds now, after a write by this tab. */
  function written(fallback) {
    const stored = store.readStored();
    seen = stored.text;
    base = stored.save ?? fallback;
  }

  /** Take in what another tab has stored since. @returns {boolean} whether it did */
  function catchUp() {
    const stored = store.readStored();
    if (stored.text === seen || !stored.save) return false;
    save = merge(base, save, stored.save);
    seen = stored.text;
    base = stored.save;
    return true;
  }

  /** @returns {boolean} another tab's save came in on the way */
  function write() {
    const takenOver = catchUp();
    unstored = false;
    // A write that fails keeps `base`, so that a later merge still sees what is not stored.
    if (store.saveStore(save)) written(save);
    return takenOver;
  }

  function takeOver() {
    apply();
    onTakenOver?.();
  }

  /** Before something is worked out from the save: another tab may have changed it. @returns {boolean} whether it had */
  function fresh() {
    const came = catchUp();
    if (came) takeOver();
    return came;
  }

  store.watchStore(fresh);

  return {
    get save() { return save; },
    apply,
    fresh,
    /** Store these fields and apply them at once. @param {Partial<S>} patch */
    change(patch) {
      save = { ...save, ...patch };
      if (write()) takeOver();
      else apply();
    },
    /** Hold these fields until `store()`: for what changes often and shows nowhere by itself. @param {Partial<S>} patch */
    keep(patch) {
      save = { ...save, ...patch };
      unstored = true;
    },
    /** Write what was kept, if anything. */
    store() {
      if (unstored && write()) takeOver();
    },
    /** A save that the store has already written: reset or import. @param {S} next */
    replace(next) {
      save = next;
      unstored = false;
      written(next);
      apply();
    },
  };
}
