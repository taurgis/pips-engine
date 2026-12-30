/**
 * The screens that every game has, opened in a real browser on the built game:
 * start, map, settings and a level, on a small phone and on a tablet. Every
 * screen must come up without an error and without asking another host. With
 * axe (AX8, docs/accessibility.md) it also looks for what axe refuses, for
 * letters under 14 px and for buttons under 44 px.
 *
 * What is found and known is in the game's tests/screens-known.json: a list of
 * lines as printed here. Anything not in it fails.
 *
 * A game's tools/screens.mjs calls `screensCli` with its own playwright, vite
 * and axe-core. The browser is the first argument: chromium (default) or webkit.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SIZES = [{ width: 375, height: 667 }, { width: 1024, height: 768 }];
/**
 * Where each screen is, from the start screen: the `data-key` of what opens it, or
 * `{ open, until }` for a screen that takes a while to come: `until` is a CSS
 * selector that is there once it has, such as `.home[hidden]`. A screen that one
 * button does not reach (a mistake, an end card) has a function as `open`: it is
 * given the page on the start screen and plays its way there.
 */
export const SCREENS = { start: null, map: 'map', settings: 'settings', play: 'play' };
// Not 4190: browsers refuse a list of ports, and that one is on it (WebKit holds to it).
export const PORT = 4183;
export const LETTER = 14;
export const TARGET = 44;

/** Runs in the page: letters and buttons that are too small, among those a child can see. */
function tooSmall({ letter, target }) {
  const found = [];
  const name = (el) => [el.tagName.toLowerCase(), el.dataset.key ? `[${el.dataset.key}]` : '', ...[...el.classList].slice(0, 2).map((c) => `.${c}`)].join('');
  const seen = (el) => {
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (node.hidden || node.getAttribute('aria-hidden') === 'true' || style.visibility === 'hidden'
        || style.display === 'none' || Number(style.opacity) === 0) return false;
    }
    const box = el.getBoundingClientRect();
    return box.width > 1 && box.height > 1 && box.right > 0 && box.bottom > 0 && box.left < innerWidth && box.top < innerHeight;
  };
  for (const el of document.body.querySelectorAll('*')) {
    const own = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
    if (own && !['SCRIPT', 'STYLE', 'OPTION', 'NOSCRIPT'].includes(el.tagName) && seen(el)) {
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < letter - 0.05) found.push(`letter under ${letter} px: ${name(el)}`);
    }
    if (el.matches('button, [role="button"], a[href], input, select') && seen(el) && !el.disabled) {
      const box = el.getBoundingClientRect();
      if (box.width < target - 0.5 || box.height < target - 0.5) found.push(`target under ${target} px: ${name(el)}`);
    }
  }
  return found;
}

/** What axe refuses on the page, one line for each rule and element. */
async function axeFinds(page, axe) {
  await page.evaluate(axe.source);
  const result = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }));
  return result.violations.flatMap((rule) => rule.nodes.map((node) => `axe ${rule.id}: ${node.target.join(' ')}`));
}

/** One screen on a fresh device: what went wrong, and with `axe` what is not good to use. */
async function look(browser, url, { size, open, until, axe, wait }) {
  const context = await browser.newContext({ viewport: size, hasTouch: true, locale: 'en-GB' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`error: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`error: ${message.text()}`);
  });
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(url).origin) {
      errors.push(`request to another host: ${request.url()}`);
    }
  });
  try {
    await page.goto(url);
    await page.waitForSelector('#loading.is-done', { state: 'attached', timeout: 60_000 });
    if (typeof open === 'function') await open(page);
    else if (open) await page.click(`[data-key="${open}"]`, { timeout: 30_000 });
    if (until) await page.waitForSelector(until, { state: 'attached', timeout: 60_000 });
    await page.waitForTimeout(wait);
    if (!axe) return errors;
    return [...errors, ...await axeFinds(page, axe), ...await page.evaluate(tooSmall, { letter: LETTER, target: TARGET })];
  } catch (error) {
    return [...errors, `could not look: ${error.message.split('\n')[0]}`];
  } finally {
    await context.close();
  }
}

/**
 * Every line found, as `screen width: what`. `url` is the served game.
 * @typedef {string|null|{ open: string|((page: any) => Promise<unknown>), until?: string }} Screen
 * @param {{ browser: any, url: string, axe?: { source: string }, screens?: Record<string, Screen>, wait?: number }} how
 */
export async function lookAround({ browser, url, axe, screens = SCREENS, wait = 3000 }) {
  const found = new Set();
  for (const size of SIZES) {
    for (const [screen, at] of Object.entries(screens)) {
      const { open, until } = typeof at === 'string' ? { open: at, until: undefined } : at ?? {};
      for (const line of await look(browser, url, { size, open, until, axe, wait })) found.add(`${screen} ${size.width}: ${line}`);
    }
  }
  return [...found].sort();
}

/** The command line: `[chromium|webkit]`. `root` is the URL of the game, built already. */
export async function screensCli({ root: url, playwright, vite, axe, screens, argv = process.argv.slice(2) }) {
  const root = fileURLToPath(url);
  const engine = argv[0] ?? 'chromium';
  const knownFile = join(root, 'tests', 'screens-known.json');
  const known = new Set(existsSync(knownFile) ? JSON.parse(readFileSync(knownFile, 'utf8')) : []);
  const server = await vite.preview({ root, preview: { port: PORT, strictPort: false } });
  const browser = await playwright[engine].launch(engine === 'chromium' ? { executablePath: process.env.PIP_CHROMIUM || undefined } : {});
  try {
    // axe and the sizes are the same in every browser: once is enough.
    const found = await lookAround({ browser, url: server.resolvedUrls.local[0], axe: engine === 'chromium' ? axe : undefined, screens });
    const fresh = found.filter((line) => !known.has(line));
    const gone = engine === 'chromium' ? [...known].filter((line) => !found.includes(line)) : [];
    if (gone.length) console.log(`Known but not found (take them out of tests/screens-known.json):\n  ${gone.join('\n  ')}`);
    if (fresh.length) {
      console.error(`SCREENS FAILED in ${engine}:\n  ${fresh.join('\n  ')}`);
      process.exitCode = 1;
    } else {
      console.log(`SCREENS OK in ${engine}: ${Object.keys(screens ?? SCREENS).join(', ')} at ${SIZES.map((s) => s.width).join(' and ')} px; ${found.length} known lines`);
    }
  } finally {
    await browser.close();
    await server.close();
  }
}
