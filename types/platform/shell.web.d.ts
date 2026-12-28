export { createInstall } from "./install.js";
/** Whether a link may lead out of the game. */
export const linksOut: true;
export { createCrashReports, isGameCrash, scrubEvent } from "./crash-reports.js";
export { requestPersistentStorage, startUpdates, UPDATE_CHECK_MS } from "./pwa-core.js";
