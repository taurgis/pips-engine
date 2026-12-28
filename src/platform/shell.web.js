/**
 * @file What is different in a game that is an app, in a browser: crash reports,
 * installing, new versions and links that leave the game. A game imports these
 * from `pips-engine/platform/shell.js`. A build with the export condition `app`
 * gets `shell.app.js` there, which has the same names and does none of it.
 */

export { createCrashReports, isGameCrash, scrubEvent } from './crash-reports.js';
export { createInstall } from './install.js';
export { requestPersistentStorage, startUpdates, UPDATE_CHECK_MS } from './pwa-core.js';

/** Whether a link may lead out of the game. */
export const linksOut = true;
