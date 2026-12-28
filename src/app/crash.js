/**
 * @file Crash reports: apply the adult's choice, and notice the first crash
 * while they are off, so that an adult can be invited to turn them on.
 */

/**
 * @param {() => any} getSave
 * @param {() => void} onCrashWhileOff
 * @param {{ set(on: boolean): unknown, watch(options: { onCrashWhileOff: () => void }): unknown }} reports
 *   the game's crash reports (`createCrashReports` of `platform/shell.js`)
 */
export function connectCrashReports(getSave, onCrashWhileOff, reports) {
  const apply = () => reports.set(getSave().crashReports);
  window.addEventListener('online', apply);
  const { crashReports, crashPromptDismissed } = getSave();
  if (!crashReports && !crashPromptDismissed) reports.watch({ onCrashWhileOff });
  apply();
  return { apply };
}
