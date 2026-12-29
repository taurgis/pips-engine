/**
 * Pictures of the screens of two builds of a game, side by side: moving a screen
 * into the engine changes no pixel. The start screen, the settings and every page
 * behind them, the sum, the card for when the time is up, a phone on its side and
 * the notice for a lost picture, in a few languages at two sizes and in a low
 * window; the start screen on the way and the screen beside the map (the colony,
 * the pool, the jars, the hill, the shelf), also small and low; and the map with
 * the levels behind its stops, at four points of the journey. The 3D pictures
 * behind them are hidden: `run.mjs` compares those. A game that is a park and
 * has no levels (`screens.park` in games.json) has no map: its start screen is
 * taken with the question about sound, with no park yet and with one.
 *
 * Run: npm run compare:screens -- <old checkout> <new checkout> <game> [pictures folder] [map]
 * With `map` at the end: only the map.
 * Both checkouts need their node_modules; each is built first.
 */
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { GAMES } from '../games.mjs';
import { parkSaves } from './park-save.mjs';

const SIZES = [{ width: 375, height: 667 }, { width: 1024, height: 768 }];
/** A low window with a mouse: a phone held like that asks to be turned. */
const LOW = { width: 667, height: 375 };
/** The start screen and the map have rules of their own for a small and for a low screen. */
const MAP_SIZES = [...SIZES, { width: 320, height: 568 }, { width: 700, height: 420 }];
/** The third screen of a start screen, by the key of its button. */
const THIRD = '[data-key="colony"], [data-key="pool"], [data-key="jars"], [data-key="hill"], [data-key="shelf"]';
/** How many levels are solved, from the first on: early, on the way, far, all. */
const JOURNEY = [4, 37, 123, 200];
const LANGUAGES = ['nl-NL', 'en-GB', 'de-DE', 'fr-FR', 'ru-RU', 'ar-EG', 'ja-JP', 'ko-KR'];
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8',
};
/** No 3D picture, and nothing that moves on its own. */
const STILL = 'canvas { visibility: hidden !important; } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }';

function serve(folder) {
  const server = createServer((request, response) => {
    let path = join(folder, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!path.startsWith(folder) || !existsSync(path)) return response.writeHead(404).end();
    response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    return response.end(readFileSync(path));
  });
  return new Promise((done) => server.listen(0, () => done({ url: `http://localhost:${server.address().port}/`, server })));
}

/** The right answer to the sum on the page, with the words the game itself uses. */
async function passGate(page, words, lang) {
  const asked = (await page.locator('.gate-sum').textContent()).replace(/\s*=.*$/, '');
  for (const [kind, from, to] of [['times', 6, 9], ['plus', 13, 58]]) {
    for (let a = from; a <= to; a += 1) {
      for (let b = from; b <= to; b += 1) {
        if (words({ kind, a, b }, lang).words !== asked) continue;
        for (const digit of String(kind === 'times' ? a * b : a + b)) await page.click(`[data-key="gate-${digit}"]`, { timeout: 10_000 });
        return page.click('[data-key="gate-ok"]');
      }
    }
  }
  throw new Error(`no sum reads "${asked}"`);
}

/** Every picture of one built checkout, by name. */
async function screensOf(browser, dir, game, only) {
  const { url, server } = await serve(join(dir, 'dist'));
  const { exportSave } = await import(pathToFileURL(join(dir, 'src/platform/store.js')).href);
  // A game that needs the words of the sum nowhere keeps no file of its own for them.
  const gate = ['src/ui/base/parental-gate.js', 'node_modules/pips-engine/src/ui/base/parental-gate.js'].map((file) => join(dir, file)).find(existsSync);
  const { challengeWords } = await import(pathToFileURL(gate).href);
  const { park = false, save: parkKey, hide = '' } = GAMES[game].screens ?? {};
  const key = park ? parkKey : GAMES[game].board.save;
  const day = new Date();
  const today = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  const saves = park ? await parkSaves(dir, exportSave, today)
    : { spent: exportSave({ solved: [1], parental: { limitMin: 15, breakEvery: 0 }, playToday: { day: today, seconds: 3000, bonus: 0, levels: 1, sinceBreak: 1 } }) };
  const pictures = {};

  async function visit(name, size, locale, walk, { save = null, phone = false, touch = true } = {}) {
    const context = await browser.newContext({
      viewport: size, locale, hasTouch: touch, isMobile: phone, reducedMotion: 'reduce', serviceWorkers: 'block',
      ...(phone ? { screen: { width: size.height, height: size.width } } : {}),
    });
    await context.addInitScript(([k, text]) => {
      window.localStorage.clear();
      if (text) window.localStorage.setItem(k, text);
      // The sum is asked in the same words in both pictures.
      let seed = 1;
      let held = null;
      /** While a number is held, chance gives nothing else. */
      window.__holdChance = (number) => {
        held = number;
      };
      Math.random = () => {
        seed = (seed * 16807) % 2147483647;
        return held ?? seed / 2147483647;
      };
    }, [key, save]);
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForSelector('[data-key="settings"]', { state: 'attached' });
    await page.addStyleTag({ content: hide ? `${STILL} ${hide} { visibility: hidden !important; }` : STILL });
    await page.evaluate(() => document.fonts.ready);
    const shot = async (what) => {
      await page.waitForTimeout(250);
      pictures[`${name}-${size.width}x${size.height}-${locale}-${what}`] = await page.screenshot({ animations: 'disabled' });
    };
    try {
      await walk(page, shot);
    } finally {
      await context.close();
    }
  }

  /** A button of the start screen, or else of the dialog on top. */
  const askSum = async (page, name) => {
    // How often the hidden picture has used chance depends on the time: hold it, for the same sum in both.
    await page.evaluate(() => window.__holdChance(0.3));
    await tap(page, name);
    await page.waitForSelector('.gate-sum');
    await page.evaluate(() => window.__holdChance(null));
  };
  const tap = async (page, name) => {
    const inDialog = page.locator(`.modal [data-key="${name}"]`);
    await (await inDialog.count() ? inDialog : page.locator(`[data-key="${name}"]`)).first().click();
  };
  const toStart = async (page) => {
    // The loading picture goes once the game is ready. A park keeps it in the page, marked as done.
    if (park) await page.waitForSelector('#loading.is-done', { state: 'attached', timeout: 60_000 });
    else await page.waitForSelector('#loading', { state: 'hidden', timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(1500);
  };

  const spots = async (page, shot, which) => {
    const stops = page.locator('.home-stop');
    const stop = stops.nth(which === 'first' ? 0 : await stops.count() - 1);
    // Straight to its button: Pip or the head may lie over the middle of a low screen.
    await stop.evaluate((button) => button.click());
    await shot(`${which}-stop`);
    await tap(page, 'back');
  };
  for (const n of park ? [] : JOURNEY) {
    const save = exportSave({ solved: Array.from({ length: n }, (_, i) => i + 1) });
    for (const size of MAP_SIZES) {
      await visit(`map-${n}`, size, n === 37 ? 'ar-EG' : 'nl-NL', async (page, shot) => {
        await toStart(page);
        await page.locator('[data-key="map"], [data-key="rooms"]').first().click();
        await page.waitForSelector('.home-stop');
        await shot('map');
        await page.locator('.home-field, .walk-field').first().evaluate((field) => field.scrollTo(0, field.scrollHeight));
        await shot('map-foot');
        for (const which of ['first', 'last']) await spots(page, shot, which);
        await shot('map-again');
      }, { save, touch: size.height > size.width || size.height > 600 });
    }
  }
  if (only === 'map') {
    server.close();
    return pictures;
  }

  // The start screen of a child who is on the way, and the third screen beside the map.
  const far = park ? null : exportSave({ solved: Array.from({ length: 123 }, (_, i) => i + 1), soundChosen: true });
  for (const size of park ? [] : [...MAP_SIZES, LOW]) {
    for (const locale of LANGUAGES) {
      await visit('home', size, locale, async (page, shot) => {
        await toStart(page);
        await shot('start');
        const third = page.locator(THIRD);
        if (!await third.count()) return;
        await third.first().click();
        await page.waitForSelector('[data-key="back"]');
        await shot('third');
        await tap(page, 'back');
        await shot('start-again');
      }, { save: far, touch: size.height > size.width || size.height > 600 });
    }
  }

  for (const size of [...SIZES, LOW]) {
    const mouse = size === LOW ? { touch: false } : {};
    for (const locale of LANGUAGES) {
      // A fresh device asks about sound; one that has answered offers its islands.
      for (const [name, save] of park ? [['asking', null], ['empty', saves.empty]] : []) {
        await visit(name, size, locale, async (page, shot) => {
          await toStart(page);
          await shot('start');
        }, { save, ...mouse });
      }
      await visit('settings', size, locale, async (page, shot) => {
        await toStart(page);
        await shot('start');
        await tap(page, 'settings');
        await shot('first');
        await tap(page, 'volume');
        await shot('volume');
        await tap(page, 'back');
        await tap(page, 'language');
        await shot('language');
        await tap(page, 'back');
        await askSum(page, 'grownups');
        await shot('sum');
        const language = locale.split('-')[0];
        await passGate(page, challengeWords, language);
        for (const part of ['time', 'game', 'saves', 'access', 'about']) {
          await tap(page, `tab-${part}`);
          await shot(part);
          await page.locator('.settings-card').evaluate((card) => card.scrollTo(0, card.scrollHeight));
          await shot(`${part}-foot`);
        }
        await tap(page, 'tab-saves');
        for (const view of ['backup', 'restore']) {
          await tap(page, view);
          await shot(view);
          await tap(page, 'back');
        }
        // Starting again is asked the sum once more.
        await askSum(page, 'reset');
        await passGate(page, challengeWords, language);
        await shot('reset');
      }, { save: saves.park, ...mouse });
      await visit('spent', size, locale, async (page, shot) => {
        await toStart(page);
        await tap(page, 'play');
        await page.waitForSelector('.modal-card');
        await shot('tired');
      }, { save: saves.spent, ...mouse });
    }
    if (size !== LOW) await visit('lost', size, 'nl-NL', async (page, shot) => {
      await toStart(page);
      await page.evaluate(() => document.getElementById('scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
      await page.waitForSelector('.notice', { timeout: 20_000 });
      await shot('notice');
    });
  }
  for (const locale of ['nl-NL', 'ar-EG']) {
    await visit('turned', { width: 667, height: 375 }, locale, async (page, shot) => {
      await page.waitForSelector('.turn');
      await shot('turn');
    }, { phone: true });
  }
  server.close();
  return pictures;
}

/** The names of the pictures that differ. With `folder`, both of each are written there. `only`: 'map' for nothing but the map. */
export async function compareScreens(oldDir, newDir, game, folder = null, only = null) {
  if (!GAMES[game]?.board && !GAMES[game]?.screens) throw new Error(`no screens for ${game}: add its board to tools/games.json`);
  // Without these, a corner of a button now and then comes out a shade different from one run to the next.
  const browser = await chromium.launch({ args: ['--disable-partial-raster', '--disable-skia-runtime-opts', '--disable-gpu'] });
  try {
    const dirs = [resolve(oldDir), resolve(newDir)];
    for (const dir of dirs) execFileSync('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: dir, stdio: 'inherit' });
    const [before, after] = await Promise.all(dirs.map((dir) => screensOf(browser, dir, game, only)));
    const names = [...new Set([...Object.keys(before), ...Object.keys(after)])];
    const differ = names.filter((name) => !before[name] || !after[name] || !before[name].equals(after[name]));
    if (folder) {
      mkdirSync(folder, { recursive: true });
      // Nothing differs: a few pictures all the same, to see that there was something to compare.
      for (const name of differ.length ? differ : names.slice(0, 8)) {
        if (before[name]) writeFileSync(join(folder, `${name}.old.png`), before[name]);
        if (after[name]) writeFileSync(join(folder, `${name}.new.png`), after[name]);
      }
    }
    return { differ, total: names.length };
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [oldDir, newDir, game, folder, only] = process.argv.slice(2);
  if (!game) {
    console.error('usage: npm run compare:screens -- <old checkout> <new checkout> <game> [pictures folder] [map]');
    process.exit(2);
  }
  const { differ, total } = await compareScreens(oldDir, newDir, game, folder, only);
  console.log(`${game}: ${differ.length} of ${total} screens differ${differ.map((name) => `\n  ${name}`).join('')}`);
  process.exit(differ.length ? 1 : 0);
}
