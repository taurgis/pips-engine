/** A game that cannot start says so, and takes its boot picture away. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { showStartupError } from '../../src/app/startup-error.js';
import { attachTestHook } from '../../src/app/test-hook.js';
import { installBrowser } from '../../testing/fake-browser.js';

test('the notice, the game by name in the console, and no boot picture', (context) => {
  const browser = installBrowser();
  const said = context.mock.method(console, 'error', () => {});
  const boot = browser.document.createElement('div');
  browser.document.getElementById = (id) => (id === 'loading' ? boot : null);
  showStartupError(new Error('no WebGL'), 'A game');
  assert.equal(said.mock.calls[0].arguments[0], 'A game could not start');
  assert.equal(boot.className, 'is-hidden');
  assert.ok(browser.byClass('notice'));
});

test('a game may show its own notice', (context) => {
  const browser = installBrowser();
  context.mock.method(console, 'error', () => {});
  browser.document.getElementById = () => null;
  const shown = [];
  showStartupError(new Error('no WebGL'), 'A game', (key) => shown.push(key));
  assert.deepEqual(shown, ['base.startupError']);
});

test('the browser test gets the game only when it asked for it', () => {
  const browser = installBrowser();
  assert.doesNotThrow(() => attachTestHook({ a: 1 }));
  const got = [];
  browser.window.__PIP_TEST__ = { attach: (api) => got.push(api) };
  attachTestHook({ a: 2 });
  assert.deepEqual(got, [{ a: 2 }]);
});
