/**
 * Ask the browser to keep the save and the offline files when the device runs
 * low on space. Firefox shows a permission question for this, so it is not
 * asked there: a child would be the one to see it.
 *
 * @returns {Promise<boolean>} whether storage is now persistent
 */
export function requestPersistentStorage(nav: any): Promise<boolean>;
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
export function startUpdates({ registerSW, onUpdateReady, canApply }: {
    registerSW: (options: any) => ((reload?: boolean) => Promise<void>);
    onUpdateReady?: () => void;
    canApply?: () => boolean;
}, { nav, doc, location, setIntervalFn, setTimeoutFn, now, }?: any): {
    applyUpdate(): void;
    makeRoom(): boolean;
};
/** How often an open app looks for a new version. */
export const UPDATE_CHECK_MS: number;
