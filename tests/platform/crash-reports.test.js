/** What the crash reports send, and when. That nothing leaves before an adult's yes, with Sentry itself, is each game's test: Sentry is its package. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCrashReports, isGameCrash, scrubEvent } from '../../src/platform/crash-reports.js';

const DSN = 'https://publickey@o0.ingest.example/1';
const ORIGIN = 'https://example.github.io';
const NEVER = () => Promise.reject(new Error('must not load'));

function fakeWindow() {
  const listeners = {};
  return {
    location: { origin: ORIGIN },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeEventListener: (type) => { delete listeners[type]; },
    crash: (error) => listeners.error?.({ error, filename: `${ORIGIN}/a-game/assets/a.js` }),
  };
}

test('without a DSN, or without a way to load the SDK, nothing is available', async () => {
  const silent = { location: {}, addEventListener() { throw new Error('must not listen'); } };
  for (const config of [{}, { dsn: DSN }, { loadSdk: NEVER }]) {
    const reports = createCrashReports(config);
    assert.equal(reports.available(), false);
    assert.equal(await reports.set(true), false);
    assert.doesNotThrow(() => reports.watch({ target: silent }));
  }
  assert.equal(createCrashReports({ dsn: DSN, loadSdk: NEVER }).available(), true);
});

test('the SDK is loaded only after a yes, which sends the first crash, and a no stops it', async () => {
  let loads = 0;
  const sent = [];
  const closed = [];
  const reports = createCrashReports({
    dsn: DSN,
    loadSdk: async () => {
      loads += 1;
      return { init() {}, captureException: (error) => sent.push(error.message), getClient: () => ({ close: async (ms) => closed.push(ms) }) };
    },
  });
  const target = fakeWindow();
  let invitations = 0;
  reports.watch({ target, onCrashWhileOff: () => { invitations += 1; } });
  target.crash(new TypeError('lamp is undefined'));
  target.crash(new TypeError('again'));
  await reports.set(false);
  assert.equal(invitations, 1);
  assert.equal(loads, 0, 'the SDK is not even loaded');

  assert.equal(await reports.set(true), true);
  assert.deepEqual(sent, ['lamp is undefined']);
  await reports.set(false);
  assert.deepEqual(closed, [0]);
});

test('a no while the SDK is loading stops it, and a later yes still works', async () => {
  const started = [];
  let release;
  const reports = createCrashReports({
    dsn: DSN,
    loadSdk: () => new Promise((resolve) => {
      release = () => resolve({ init: (options) => started.push(options), captureException() {} });
    }),
  });
  const first = reports.set(true);
  await reports.set(false);
  release();
  assert.equal(await first, false);
  assert.equal(started.length, 0);
  const second = reports.set(true);
  release();
  assert.equal(await second, true);
  assert.equal(started.length, 1);
});

test('errors only: no personal data, tracing, replay, sessions or breadcrumbs', () => {
  const options = createCrashReports({ dsn: DSN, loadSdk: NEVER }).options();
  const { userInfo, cookies, httpHeaders, urlQueryParams, stackFrameVariables } = options.dataCollection;
  assert.deepEqual([userInfo, cookies, httpHeaders, urlQueryParams, stackFrameVariables], [false, false, false, false, false]);
  assert.deepEqual(options.dataCollection.httpBodies, []);
  assert.equal('tracesSampleRate' in options, false);
  assert.equal('replaysSessionSampleRate' in options, false);
  assert.equal(options.maxBreadcrumbs, 0);
  assert.equal(options.beforeBreadcrumb(), null);
  assert.equal(options.beforeSend({ message: 'x' }), null, 'nothing is sent while off');
  const names = ['InboundFilters', 'BrowserApiErrors', 'Breadcrumbs', 'GlobalHandlers', 'HttpContext', 'BrowserSession', 'Replay'];
  assert.deepEqual(options.integrations(names.map((name) => ({ name }))).map((i) => i.name), ['InboundFilters', 'GlobalHandlers']);
});

test('an event is scrubbed down to the error and its stack', () => {
  const event = scrubEvent({
    user: { ip_address: '{{auto}}', id: 'child' },
    request: { url: 'https://example.test/?save=abc' },
    server_name: 'host', breadcrumbs: [{}], extra: { save: 'x' }, tags: { a: 1 },
    contexts: { device: { model: 'iPad' }, os: {}, runtime: { name: 'browser' } },
    exception: { values: [{ stacktrace: { frames: [{ filename: 'https://g.test/a.js?v=1', abs_path: 'https://g.test/a.js#x', vars: { x: 1 } }] } }] },
  });
  for (const key of ['request', 'server_name', 'breadcrumbs', 'extra', 'tags']) assert.equal(key in event, false, key);
  assert.deepEqual(event.user, { ip_address: null });
  assert.deepEqual(event.contexts, { runtime: { name: 'browser' } });
  assert.deepEqual(event.exception.values[0].stacktrace.frames[0], { filename: 'https://g.test/a.js', abs_path: 'https://g.test/a.js' });
});

test('only crashes of the game itself count', () => {
  assert.equal(isGameCrash(new TypeError('x'), `${ORIGIN}/a-game/assets/a.js`, ORIGIN), true);
  assert.equal(isGameCrash(new TypeError('x'), 'chrome-extension://abc/content.js', ORIGIN), false);
  assert.equal(isGameCrash(new Error('ResizeObserver loop completed with undelivered notifications.'), '', ORIGIN), false);
  assert.equal(isGameCrash(Object.assign(new Error('play'), { name: 'NotAllowedError' }), '', ORIGIN), false);
  assert.equal(isGameCrash('text', '', ORIGIN), false);
});
