/** When a new version may replace the running one. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { UPDATE_CHECK_MS, requestPersistentStorage, startUpdates } from '../../src/platform/pwa-core.js';

function eventHost(initial = {}) {
  const listeners = [];
  return Object.assign(initial, {
    addEventListener: (type, fn) => listeners.push({ type, fn }),
    dispatch(type) {
      for (const listener of [...listeners]) if (listener.type === type) listener.fn();
    },
  });
}

/** A browser stand-in with a service worker that waits. */
function setup({ visibility = 'visible', levelOpen = false, controller = null } = {}) {
  const h = {
    levelOpen,
    reloads: 0,
    updates: [],
    posted: [],
    ready: 0,
    timers: [],
    intervals: [],
    checks: 0,
    time: 1_000_000,
    doc: eventHost({ visibilityState: visibility }),
    nav: { onLine: true, userAgent: 'Safari', serviceWorker: eventHost({ controller }) },
  };
  h.hide = () => {
    h.doc.visibilityState = 'hidden';
    h.doc.dispatch('visibilitychange');
  };
  h.show = () => {
    h.doc.visibilityState = 'visible';
    h.doc.dispatch('visibilitychange');
  };
  h.pwa = startUpdates({
    registerSW(options) {
      h.sw = options;
      return async (reload) => h.updates.push(reload);
    },
    onUpdateReady: () => { h.ready += 1; },
    canApply: () => !h.levelOpen,
  }, {
    nav: h.nav,
    doc: h.doc,
    location: { reload: () => { h.reloads += 1; } },
    setIntervalFn: (fn, ms) => h.intervals.push({ fn, ms }),
    setTimeoutFn: (fn, ms) => h.timers.push({ fn, ms }),
    now: () => h.time,
  });
  h.sw.onRegisteredSW('sw.js', {
    update: async () => { h.checks += 1; },
    waiting: { postMessage: (message) => h.posted.push(message) },
  });
  return h;
}

test('a new version waits while the app is visible', () => {
  const h = setup();
  h.sw.onNeedRefresh();
  h.doc.dispatch('visibilitychange');
  assert.equal(h.ready, 1);
  assert.deepEqual(h.updates, []);
  assert.equal(h.reloads, 0);
});

test('it is applied when the app is hidden and no level is open', () => {
  const h = setup({ levelOpen: true });
  h.sw.onNeedRefresh();
  h.hide();
  assert.deepEqual(h.updates, [], 'a level is open');
  h.levelOpen = false;
  h.show();
  h.hide();
  assert.deepEqual(h.updates, [true]);
  assert.deepEqual(h.posted, [{ type: 'SKIP_WAITING' }]);
  h.nav.serviceWorker.dispatch('controllerchange');
  assert.equal(h.reloads, 1);
  h.hide();
  assert.deepEqual(h.updates, [true], 'once');
});

test('found while already hidden, it is applied at once', () => {
  const h = setup({ visibility: 'hidden' });
  h.sw.onNeedRefresh();
  assert.deepEqual(h.updates, [true]);
  assert.equal(h.ready, 0);
});

test('a level opened before the new version takes over holds the reload back', () => {
  const h = setup({ visibility: 'hidden' });
  h.sw.onNeedRefresh();
  h.levelOpen = true;
  h.doc.visibilityState = 'visible';
  h.timers[0].fn();
  assert.equal(h.reloads, 0);
  h.levelOpen = false;
  h.hide();
  assert.equal(h.reloads, 1);
});

test('Update always reloads, also when the change of worker is missed', () => {
  const h = setup();
  h.sw.onNeedRefresh();
  h.pwa.applyUpdate();
  assert.deepEqual(h.updates, [true]);
  assert.equal(h.reloads, 0);
  assert.ok(h.timers[0].ms <= 3000);
  h.timers[0].fn();
  h.nav.serviceWorker.dispatch('controllerchange');
  assert.equal(h.reloads, 1, 'and only once');
});

test('an iPad that stopped the page before it could reload does so when the app is taken up again', () => {
  const h = setup({ visibility: 'hidden' });
  h.sw.onNeedRefresh();
  h.time += 3_600_000;
  h.show();
  assert.equal(h.reloads, 0);
  h.time += 300;
  h.nav.serviceWorker.dispatch('controllerchange');
  h.timers[0].fn();
  assert.equal(h.reloads, 1, 'nobody has begun anything yet, and only once');
});

test('an update started while hidden does not reload once somebody looks at the start screen', () => {
  const h = setup({ visibility: 'hidden' });
  h.sw.onNeedRefresh();
  h.show();
  h.time += 6000;
  h.timers[0].fn();
  h.nav.serviceWorker.dispatch('controllerchange');
  assert.equal(h.reloads, 0, 'no reload in plain sight');
  assert.equal(h.ready, 1, 'the Update button instead');
  h.hide();
  assert.equal(h.reloads, 1);
});

test('a page that was taken over never reloads over a level or a dialog, however it is seen again', () => {
  const h = setup({ visibility: 'hidden' });
  h.sw.onNeedRefresh();
  h.levelOpen = true;
  h.show();
  h.nav.serviceWorker.dispatch('controllerchange');
  h.timers[0].fn();
  h.hide();
  h.show();
  assert.equal(h.reloads, 0);
  h.levelOpen = false;
  h.hide();
  assert.equal(h.reloads, 1);
});

test('a page that was taken over makes room before a level opens, another one does not', () => {
  const h = setup();
  assert.equal(h.pwa.makeRoom(), false);
  h.sw.onNeedRefresh();
  assert.equal(h.pwa.makeRoom(), false, 'the new version only waits: every file of this one is there');
  h.sw.onNeedReload();
  assert.equal(h.reloads, 0, 'not in plain sight');
  assert.equal(h.pwa.makeRoom(), true);
  assert.equal(h.reloads, 1);
});

test('a change of worker that the plugin does not tell of counts too, but the first worker is of this version', () => {
  const h = setup();
  h.nav.serviceWorker.dispatch('controllerchange');
  assert.equal(h.pwa.makeRoom(), false, 'the first worker of all');
  h.nav.serviceWorker.dispatch('controllerchange');
  assert.equal(h.ready, 1);
  assert.equal(h.pwa.makeRoom(), true);
  const old = setup({ controller: {} });
  old.nav.serviceWorker.dispatch('controllerchange');
  old.sw.onNeedReload();
  assert.deepEqual([old.reloads, old.ready], [0, 1], 'told twice, it counts once');
  old.hide();
  assert.equal(old.reloads, 1);
  const tapped = setup({ controller: {} });
  tapped.pwa.applyUpdate();
  tapped.nav.serviceWorker.dispatch('controllerchange');
  assert.equal(tapped.reloads, 1, 'an update that was asked for reloads once');
});

test('a tap on Update still reloads, also after a reload was held back', () => {
  const h = setup({ visibility: 'hidden' });
  h.sw.onNeedRefresh();
  h.show();
  h.time += 6000;
  h.timers[0].fn();
  h.pwa.applyUpdate();
  assert.ok(h.timers[1].ms <= 2500);
  h.timers[1].fn();
  assert.equal(h.reloads, 1);
});

test('a version applied by another tab reloads only at a quiet moment', () => {
  const h = setup({ levelOpen: true });
  h.sw.onNeedReload();
  h.hide();
  assert.equal(h.reloads, 0);
  h.show();
  h.time += 6000;
  h.levelOpen = false;
  assert.equal(h.reloads, 0, 'not under the child’s eyes');
  assert.equal(h.ready, 1, 'the Update button is offered');
  h.hide();
  assert.equal(h.reloads, 1);
});

test('an open app looks for a new version now and then, but not offline', () => {
  const h = setup();
  assert.equal(h.intervals[0].ms, UPDATE_CHECK_MS);
  h.intervals[0].fn();
  h.show();
  assert.equal(h.checks, 2);
  h.nav.onLine = false;
  h.intervals[0].fn();
  assert.equal(h.checks, 2);
});

test('storage is kept where that asks nothing of the person', async () => {
  let asked = 0;
  const nav = (userAgent) => ({ userAgent, storage: { persisted: async () => false, persist: async () => { asked += 1; return true; } } });
  assert.equal(await requestPersistentStorage(nav('Mozilla/5.0 Safari/604.1')), true);
  assert.equal(await requestPersistentStorage(nav('Mozilla/5.0 Firefox/140.0')), false);
  assert.equal(await requestPersistentStorage({}), false);
  assert.equal(asked, 1);
});
