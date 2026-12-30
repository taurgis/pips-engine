/**
 * @file `shell.web.js` for a game that is an app (docs/research/app-stores.md):
 * the same names, and nothing happens. The store and the app see to installing
 * and new versions; no crash reports are sent, and no link leads out.
 */

export const createCrashReports = (/** @type {any} */ _config) => ({
  available: () => false,
  options: () => ({}),
  set: async (/** @type {boolean} */ _on) => false,
  watch: (/** @type {any} */ _options) => () => {},
});

export const isGameCrash = (/** @type {unknown} */ _error, _filename = '', _origin = '') => false;
export const scrubEvent = (/** @type {any} */ _event) => null;

export const createInstall = (/** @type {any} */ _platform) => ({
  way: () => /** @type {'installed'|'prompt'|'ios'|'browser'} */ ('installed'),
  offlineReady: () => true,
  ask: async () => {},
  onChange: (/** @type {() => void} */ _listener) => {},
});

export const UPDATE_CHECK_MS = 30 * 60 * 1000;
export const requestPersistentStorage = async (/** @type {any} */ _nav) => false;
export const startUpdates = (/** @type {any} */ _options, /** @type {any} */ _platform) => ({ applyUpdate: () => {}, makeRoom: () => false });

export const linksOut = false;
