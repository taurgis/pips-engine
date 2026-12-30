/**
 * @file When a new version may replace the running one.
 *
 * A new version waits. It is applied while the app is hidden, with no level and
 * no dialog open, or when someone taps Update. It never reloads under a child's
 * eyes, and never throws away what a grown-up was typing.
 *
 * An iPad may stop a hidden page between the change of worker and the reload.
 * The page of before then goes on when the app is taken up again, while the
 * worker and the server have the files of the new version: what it still has to
 * fetch is gone, or in a form it cannot read. So such a page also reloads just
 * after it is seen again on the start screen, where nobody has begun anything,
 * and a game that fetches files later calls `makeRoom()` before it opens a level.
 *
 * Free of Vite's virtual modules, so that tests can run it with stand-ins.
 */

/** After tapping Update, reload at the latest after this many ms. */
const RELOAD_FALLBACK_MS = 2500;
/** An app that came back in sight less than this ago is only just being taken up. */
const JUST_BACK_MS = 5000;
/** How often an open app looks for a new version. */
export const UPDATE_CHECK_MS = 30 * 60 * 1000;

/**
 * Ask the browser to keep the save and the offline files when the device runs
 * low on space. Firefox shows a permission question for this, so it is not
 * asked there: a child would be the one to see it.
 *
 * @returns {Promise<boolean>} whether storage is now persistent
 */
export async function requestPersistentStorage(nav) {
  try {
    const storage = nav?.storage;
    if (typeof storage?.persist !== 'function' || /Firefox\//.test(nav.userAgent || '')) return false;
    if (typeof storage.persisted === 'function' && await storage.persisted()) return true;
    return await storage.persist();
  } catch {
    return false;
  }
}

/**
 * @param {Object} options
 * @param {(options: Object) => ((reload?: boolean) => Promise<void>)} options.registerSW
 * @param {() => void} [options.onUpdateReady] a new version waits for a tap or a quiet moment
 * @param {() => boolean} [options.canApply] false while a level or a dialog is open
 * @param {Object} [platform] the browser, or stand-ins in a test
 * @returns {{ applyUpdate(): void, makeRoom(): boolean }} `applyUpdate` is the
 *   Update button. `makeRoom` reloads when a new version has taken over from this
 *   page, and says whether it does: then nothing more has to be opened
 */
export function startUpdates(
  { registerSW, onUpdateReady, canApply = () => true },
  {
    nav = window.navigator,
    doc = document,
    location = window.location,
    setIntervalFn = setInterval,
    setTimeoutFn = setTimeout,
    now = Date.now,
  } = {},
) {
  let updateWaiting = false;
  let reloadWaiting = false;
  let registration = null;
  let told = false;
  let applying = false;
  let back = -Infinity;

  const quiet = () => doc.visibilityState === 'hidden' && canApply();
  const justBack = () => doc.visibilityState !== 'hidden' && now() - back < JUST_BACK_MS && canApply();

  requestPersistentStorage(nav);

  /** Show the Update button, once. */
  function tell() {
    if (told) return;
    told = true;
    onUpdateReady?.();
  }

  /** Not now: reload at the next quiet moment, or when someone taps Update. */
  function holdBack() {
    reloadWaiting = true;
    tell();
  }

  /** A new version took over that this page did not ask for: another tab did. */
  function takenOver() {
    if (applying || reloadWaiting) return;
    updateWaiting = false;
    if (quiet() || justBack()) location.reload();
    else holdBack();
  }

  /** @param {boolean} asked true when someone tapped Update */
  function apply(asked) {
    updateWaiting = false;
    applying = true;
    let done = false;
    const reload = () => {
      if (done) return;
      done = true;
      // The app may be in sight again by now, or a level may be open.
      if (asked || quiet() || justBack()) location.reload();
      else holdBack();
    };
    // An installed app on iOS can miss the plugin's own reload, so reload on the
    // change of worker too, and after a short wait whatever happens.
    nav.serviceWorker?.addEventListener('controllerchange', reload, { once: true });
    Promise.resolve(update(true)).catch(() => {});
    try {
      registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      // The waiting worker is gone; the timer below still reloads.
    }
    setTimeoutFn(reload, RELOAD_FALLBACK_MS);
  }

  const update = registerSW({
    immediate: true,
    onNeedRefresh() {
      if (quiet()) {
        apply(false);
        return;
      }
      updateWaiting = true;
      tell();
    },
    onNeedReload: takenOver,
    onRegisteredSW(_url, registered) {
      if (!registered) return;
      registration = registered;
      // An installed app can stay open for days.
      const check = () => {
        if (nav.onLine !== false) Promise.resolve(registered.update()).catch(() => {});
      };
      setIntervalFn(check, UPDATE_CHECK_MS);
      doc.addEventListener('visibilitychange', () => {
        if (doc.visibilityState === 'visible') check();
      });
    },
    onRegisterError(error) {
      console.warn('No offline support this time', error);
    },
  });

  // The plugin does not tell of every change of worker. The first one of all takes over a page of its own version.
  let had = Boolean(nav.serviceWorker?.controller);
  nav.serviceWorker?.addEventListener('controllerchange', () => {
    if (had) takenOver();
    had = true;
  });

  function makeRoom() {
    if (!reloadWaiting) return false;
    reloadWaiting = false;
    location.reload();
    return true;
  }

  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState !== 'hidden') back = now();
    if (quiet() || justBack()) makeRoom();
    if (updateWaiting && quiet()) apply(false);
  });

  return { applyUpdate: () => apply(true), makeRoom };
}
