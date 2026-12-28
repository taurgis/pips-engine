/**
 * @file Pictures of a game itself: the ones a browser shows before it installs it (`screenshots` in
 * the manifest) and the strip in the README. The game says what is on them; this builds it, plays it
 * in a browser and saves what is seen. `playwright` and `vite` are the game's own.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from 'playwright';
import { build, preview } from 'vite';

/**
 * Build the game, serve it and open a browser for `work(browser, url)`.
 * @param {string} root the folder of the game
 * @param {(browser: import('playwright').Browser, url: string) => Promise<unknown>} work
 * @param {{ port?: number, args?: string[] }} [options] `args`: what Chromium is started with
 */
export async function withGame(root, work, { port = 4178, args } = {}) {
  await build({ root, logLevel: 'warn' });
  const server = await preview({ root, preview: { port, strictPort: false }, logLevel: 'warn' });
  const browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined, args });
  try {
    return await work(browser, server.resolvedUrls.local[0]);
  } finally {
    await browser.close();
    await server.close();
  }
}

/**
 * One picture of the game, on a device with a save of its own.
 *
 * @param {import('playwright').Browser} browser @param {string} url
 * @param {object} shot
 * @param {object} shot.screen the context's `viewport` and `deviceScaleFactor`
 * @param {string} shot.saveKey @param {string} shot.save the save, as the game exports it
 * @param {(page: import('playwright').Page) => Promise<unknown>} [shot.ready] until the game is there
 * @param {(page: import('playwright').Page) => Promise<unknown>} [shot.go] from there to what is to be seen
 * @param {number} [shot.settle] ms until everything has arrived @param {number} [shot.quality]
 * @param {object} [shot.device] more for the context
 * @returns {Promise<Buffer>} a JPEG
 */
export async function picture(browser, url, {
  screen, saveKey, save, go, settle = 8000, quality = 85, device = {},
  ready = (page) => page.waitForFunction(() => window.__pip),
}) {
  const context = await browser.newContext({ ...screen, hasTouch: true, locale: 'en-GB', ...device });
  await context.addInitScript(({ name, text }) => {
    window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
    window.localStorage.setItem(name, text);
  }, { name: saveKey, text: save });
  const page = await context.newPage();
  await page.goto(url);
  await ready(page);
  await go?.(page);
  await page.waitForTimeout(settle);
  const taken = await page.screenshot({ type: 'jpeg', quality });
  await context.close();
  return taken;
}

/** Write a file, and make its folder first. @param {string} file @param {Buffer} data */
export function writePicture(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}

/** Phone screens side by side in one picture. @param {Buffer[]} pictures */
export async function strip(browser, pictures, file, colour) {
  const width = 300;
  const page = await browser.newPage({ viewport: { width: pictures.length * (width + 16) + 16, height: 100 } });
  const images = pictures.map((taken) => `<img style="width:100%;border-radius:14px" src="data:image/jpeg;base64,${taken.toString('base64')}">`);
  await page.setContent(`<body style="margin:16px;background:${colour};display:grid;grid-template-columns:repeat(${pictures.length},${width}px);gap:16px">${images.join('')}</body>`);
  mkdirSync(dirname(file), { recursive: true });
  await page.screenshot({ path: file, type: 'jpeg', quality: 82, fullPage: true });
  await page.close();
}
