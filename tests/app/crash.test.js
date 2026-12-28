/** The adult's choice is applied, and the first crash is watched for only while nobody has decided. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { connectCrashReports } from '../../src/app/crash.js';
import { installBrowser } from '../../testing/fake-browser.js';

function setUp(save) {
  const browser = installBrowser();
  const seen = { set: [], watched: [] };
  const onCrash = () => {};
  const crash = connectCrashReports(() => save, onCrash, {
    set: (on) => seen.set.push(on),
    watch: (options) => seen.watched.push(options),
  });
  return { browser, crash, seen, onCrash, save };
}

test('the choice is applied at the start, when it changes, and when the device is online again', () => {
  const { browser, crash, seen, save } = setUp({ crashReports: false, crashPromptDismissed: true });
  save.crashReports = true;
  crash.apply();
  browser.window.dispatch('online');
  assert.deepEqual(seen.set, [false, true, true]);
});

test('a crash is watched for only while reports are off and nobody was asked', () => {
  const asked = setUp({ crashReports: false, crashPromptDismissed: false });
  assert.deepEqual(asked.seen.watched, [{ onCrashWhileOff: asked.onCrash }]);
  assert.deepEqual(setUp({ crashReports: true, crashPromptDismissed: false }).seen.watched, []);
  assert.deepEqual(setUp({ crashReports: false, crashPromptDismissed: true }).seen.watched, []);
});
