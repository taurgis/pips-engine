/**
 * What the browser tests of a game share: the built game on a fresh device, a save that is prepared,
 * and a record of what went wrong. Buttons are found by their `data-key`. Set PIP_SHOTS to a folder to
 * get a picture of the steps that ask for one, and PIP_CHROMIUM to use a browser that is there already.
 * `playwright` and `vite` are the game's own.
 */
import { after, afterEach, before } from 'node:test';
import { chromium } from 'playwright';
import { preview } from 'vite';

export const PORTRAIT = { width: 375, height: 667 };
export const LANDSCAPE = { width: 1024, height: 768 };

/**
 * The device says that its screen is a tablet's, also after the window changes size
 * (Playwright then makes the screen as large as the window). A low, wide window of this
 * screen is a tablet with the browser's bars; a phone on its side waits (turn.mjs).
 *
 * @param {import('playwright').BrowserContext} context
 */
export const onATablet = (context) => context.addInitScript(() => {
  Object.defineProperty(window.screen, 'width', { get: () => 768 });
  Object.defineProperty(window.screen, 'height', { get: () => 1024 });
});

export const launch = () => chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });

/** The built game, as `vite preview` serves it. @param {number} [port] another one is taken when it is in use */
export const servePreview = (port = 4174) => preview({ preview: { port, strictPort: false } });

export const key = (name) => `[data-key="${name}"]`;

export const shot = (page, name) => (process.env.PIP_SHOTS ? page.screenshot({ path: `${process.env.PIP_SHOTS}/${name}.png` }) : null);

/**
 * Every error on the page and every request to another host, as they come.
 * @param {import('playwright').Page} page @param {string} url the game's own
 */
export function watch(page, url) {
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(url).origin) {
      problems.push(`request to another host: ${request.url()}`);
    }
  });
  return problems;
}

/**
 * The server and the browser for the tests of one file.
 *
 * `saveKey` and `exportSave`: the game's, for a save that is there before the first visit; `kept` is
 * what every such save holds. `ready`: what to wait for on a fresh page. `port`: where to serve.
 * `closeEach`: close the devices after every test, so that a failed one stops drawing.
 */
export function serveGame({
  saveKey = '', exportSave = JSON.stringify, kept = { soundChosen: true, muted: true }, port = 4174, closeEach = false,
  ready = (page) => page.waitForFunction(() => window.__pip),
} = {}) {
  const game = { url: '', open: null, ready };
  const devices = new Set();
  let server;
  let browser;

  before(async () => {
    server = await servePreview(port);
    game.url = server.resolvedUrls.local[0];
    browser = await launch();
  });
  if (closeEach) {
    afterEach(async () => {
      for (const device of devices) await device.close().catch(() => {});
      devices.clear();
    });
  }
  after(async () => {
    await browser?.close();
    await server?.close();
  });

  /**
   * A fresh device, with a record of anything that went wrong.
   * @param {{ width: number, height: number }} viewport @param {object} [save] what it kept from before
   * @param {import('playwright').BrowserContextOptions} [options] more about the device
   */
  game.open = async (viewport, save, options) => {
    const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-NL', ...options });
    devices.add(context);
    if (viewport.width > viewport.height && viewport.height < 600) await onATablet(context);
    await context.addInitScript(({ name, text }) => {
      window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
      // Only the first time: a reload has to find what the game stored itself.
      if (text && !window.localStorage.getItem(name)) window.localStorage.setItem(name, text);
    }, { name: saveKey, text: save ? exportSave({ ...kept, ...save }) : null });
    const page = await context.newPage();
    const problems = watch(page, game.url);
    await page.goto(game.url);
    await ready(page);
    return { context, page, problems };
  };
  return game;
}
