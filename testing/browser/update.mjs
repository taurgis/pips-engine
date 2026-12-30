/**
 * The update path in a real browser: a new version is served while the game is open. It must not
 * reload in plain sight, over a dialog or over a level. It comes in while the game is hidden on the
 * start screen, and the progress, the settings and what others keep on the same origin stay.
 *
 * The build is served under the game's own folder, as it is online: the service worker's scope tells
 * its own stored files from those of the others.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { key, launch, PORTRAIT } from './game.mjs';

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.woff2': 'font/woff2',
};

/** A copy of the build that differs in `index.html`, as the next deploy would. */
export async function nextVersion(build = 'dist') {
  const folder = await mkdtemp(join(tmpdir(), 'pip-update-'));
  await cp(build, folder, { recursive: true });
  const change = async (name, from, to) => {
    const text = await readFile(join(folder, name), 'utf8');
    assert.match(text, from);
    await writeFile(join(folder, name), text.replace(from, to));
  };
  await change('index.html', /<\/title>/, '</title><meta name="next-version">');
  await change('sw.js', /url:"index\.html",revision:"[^"]*"/, 'url:"index.html",revision:"next-version"');
  return folder;
}

/** Serves a folder under `base`, one that can be swapped while the page is open. */
export async function serveFolder(base, first = 'dist') {
  const site = { folder: first, url: '', close: async () => {} };
  const server = createServer(async (request, response) => {
    const path = normalize(new URL(request.url, 'http://localhost').pathname);
    const file = path.startsWith(base) ? path.slice(base.length) || 'index.html' : null;
    try {
      const body = await readFile(join(site.folder, file));
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(undefined)));
  const address = /** @type {import('node:net').AddressInfo} */ (server.address());
  site.url = `http://127.0.0.1:${address.port}${base}`;
  site.close = () => new Promise((resolve) => {
    server.closeAllConnections();
    server.close(() => resolve(undefined));
  });
  return site;
}

/** Put the app in the background, or bring it back, as far as the page can tell. */
export const hide = (page, hidden) => page.evaluate((value) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (value ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}, hidden);

/** Longer than the reload that an update falls back on. */
const SOON_MS = 4000;
const stillTheSamePage = (page) => page.evaluate(() => window.__samePage === true);
const workerWaits = (page) => page.evaluate(() => navigator.serviceWorker.getRegistration().then((found) => Boolean(found?.waiting)));

async function playALevel(page) {
  await page.click(key('play'));
  await page.waitForSelector(key('home'));
}

/**
 * `updateTests({ folder, saveKey, save, kept, others })` makes the test of the update path.
 *
 * `folder`: the game's folder online. `save`: the text of a save, as the game exports it, under
 * `saveKey`; `kept`: the fields of it that must still be there. `others`: `{ storage, folders }`,
 * the keys and values others keep on this origin, and the folders of their stored files.
 * `settings`: `{ choose, classes }`, the settings to choose while a dialog is open and the classes
 * that shows on the page; without it no dialog is tried. `open`: from the start screen into a level
 * (or whatever else must not be disturbed).
 */
export function updateTests({ folder, saveKey, save, kept, others, settings = null, open = playALevel }) {
  const base = `/${folder}/`;
  const title = `a new version waits for a quiet moment on the start screen, and takes nothing ${settings ? 'away' : 'of others'}`;

  test(title, { timeout: 120_000 }, async () => {
    const site = await serveFolder(base);
    const next = await nextVersion();
    const browser = await launch();
    try {
      const origin = new URL(site.url).origin;
      const context = await browser.newContext({ viewport: PORTRAIT, hasTouch: true, locale: 'nl-NL' });
      const page = await context.newPage();
      const problems = [];
      page.on('pageerror', (error) => problems.push(error.message));
      context.on('request', (request) => {
        if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) problems.push(`request to another host: ${request.url()}`);
      });
      await page.goto(site.url);
      await page.waitForSelector(key('play'));
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));

      const manifest = await page.evaluate(() => fetch('manifest.webmanifest').then((response) => response.json()));
      assert.deepEqual([manifest.id, manifest.start_url, manifest.scope], [base, './', './']);

      // Named as their service workers name what they store.
      const theirs = others.folders.map((name) => `workbox-precache-v2-${origin}/${name}/`);
      await page.evaluate(async ({ storage, names, own, text }) => {
        for (const [name, value] of Object.entries(storage)) window.localStorage.setItem(name, value);
        for (const name of names) await (await caches.open(name)).put('/theirs', new Response('theirs'));
        window.localStorage.setItem(own, text);
      }, { storage: others.storage, names: theirs, own: saveKey, text: save });
      // The reload also puts the page under the worker's care.
      await page.reload();
      await page.waitForSelector(key('play'));
      await page.evaluate(() => { window.__samePage = true; });

      /** What the settings put on the page itself. */
      const applied = () => page.evaluate((names) => names.filter((name) => document.documentElement.classList.contains(name)), settings?.classes ?? []);
      if (settings) {
        // A choice in the settings shows at once. The dialog stays open.
        await page.click(key('settings'));
        for (const choice of settings.choose) await page.click(key(choice));
        assert.deepEqual(await applied(), settings.classes);
      }

      site.folder = next;
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((found) => found.update()));
      // Asked again and again: `waitForFunction` does not wait for a promise.
      for (const until = Date.now() + 30_000; !(await workerWaits(page));) {
        assert.ok(Date.now() < until, 'the new version waits');
        await page.waitForTimeout(100);
      }
      if (settings) {
        await hide(page, true);
        await page.waitForTimeout(SOON_MS);
        assert.ok(await stillTheSamePage(page), 'no reload over a dialog, also when hidden');
        await hide(page, false);
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(SOON_MS);
      assert.ok(await stillTheSamePage(page), 'no reload in plain sight');

      await open(page);
      await hide(page, true);
      await page.waitForTimeout(SOON_MS);
      assert.ok(await stillTheSamePage(page), 'no reload over a level, also when hidden');
      assert.ok(await workerWaits(page));
      await hide(page, false);
      await page.click(key('home'));
      await page.waitForSelector(key('play'));
      await page.waitForTimeout(SOON_MS);
      assert.ok(await stillTheSamePage(page), 'no reload back on the start screen while it is seen');
      assert.ok(await page.isVisible(key('update')), 'the start screen offers it');

      let loads = 0;
      page.on('load', () => { loads += 1; });
      await hide(page, true);
      await page.waitForFunction(() => document.querySelector('meta[name="next-version"]'));
      await page.waitForSelector(key('play'));
      await page.waitForTimeout(SOON_MS);
      assert.equal(loads, 1, 'one reload');

      if (settings) assert.deepEqual(await applied(), settings.classes, 'the settings are applied again');
      const found = await page.evaluate(async ({ own, fields, storage, names }) => {
        const { data } = JSON.parse(window.localStorage.getItem(own));
        return {
          save: Object.fromEntries(fields.map((field) => [field, data[field]])),
          storage: Object.fromEntries(Object.keys(storage).map((name) => [name, window.localStorage.getItem(name)])),
          caches: await Promise.all(names.map(async (name) => (await (await caches.open(name)).match('/theirs'))?.text())),
        };
      }, { own: saveKey, fields: Object.keys(kept), storage: others.storage, names: theirs });
      assert.deepEqual(found, { save: kept, storage: others.storage, caches: theirs.map(() => 'theirs') });
      assert.deepEqual(problems, []);
      await context.close();
    } finally {
      await browser.close();
      await site.close();
      await rm(next, { recursive: true, force: true });
    }
  });
  takenOverTest(base);
}

/**
 * The start screen has fetched what it gets ready for later. Chromium lets no new worker take over while the old one
 * still brings a file, and it may then hold on to the old one for minutes.
 */
async function atRest(page) {
  let last = Date.now();
  const more = () => { last = Date.now(); };
  page.on('request', more);
  while (Date.now() - last < 2500) await page.waitForTimeout(100);
  page.off('request', more);
}

/** An iPad stops the page before it can reload; it goes on when the app is taken up again, under the new worker. */
function takenOverTest(base) {
  test('a page that was stopped before it could reload is the new version when it is seen again', { timeout: 120_000 }, async () => {
    const site = await serveFolder(base);
    const next = await nextVersion();
    const browser = await launch();
    try {
      const context = await browser.newContext({ viewport: PORTRAIT, hasTouch: true, locale: 'nl-NL' });
      const page = await context.newPage();
      const problems = [];
      page.on('pageerror', (error) => problems.push(error.message));
      await page.goto(site.url);
      await page.waitForSelector(key('play'));
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await page.reload();
      await page.waitForSelector(key('play'));
      await atRest(page);
      site.folder = next;
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((found) => found.update()));
      await page.waitForSelector(key('update'));
      // Hidden and seen again in one step, so that nothing of the change of worker comes in between.
      await page.evaluate(() => {
        for (const value of ['hidden', 'visible']) {
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => value === 'hidden' });
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value });
          document.dispatchEvent(new Event('visibilitychange'));
        }
      });
      await page.waitForFunction(() => document.querySelector('meta[name="next-version"]'));
      await page.waitForSelector(key('play'));
      assert.deepEqual(problems, []);
      await context.close();
    } finally {
      await browser.close();
      await site.close();
      await rm(next, { recursive: true, force: true });
    }
  });
}
