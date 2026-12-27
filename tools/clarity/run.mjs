/**
 * The clarity of a game's boards, before and after (CL7): one level of each place
 * (`clarity` in games.json) on a tablet, at Balanced and on Battery saver. Red when
 * one of the sums drops by more than 5 points anywhere: nicer may not become less
 * clear. Both checkouts need their node_modules.
 *
 * Run: npm run clarity -- <old checkout> <new checkout> <game> [pictures folder]
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { build, preview } from 'vite';
import { buildGame, pass, START } from '../compare/boards.mjs';
import { GAMES } from '../games.mjs';
import { fallen, table } from './table.mjs';

const QUALITIES = ['balanced', 'saver'];
const TABLET = { width: 1024, height: 768 };
const here = fileURLToPath(new URL('.', import.meta.url));

/** page.js as one plain script, to run before the game's own. */
async function pageScript() {
  const out = await build({
    configFile: false, logLevel: 'error', publicDir: false,
    build: { write: false, minify: false, lib: { entry: join(here, 'page.js'), formats: ['iife'], name: 'clarity' } },
  });
  return [out].flat()[0].output[0].code;
}

async function play(browser, url, { script, key, save, level, shot }) {
  const context = await browser.newContext({ viewport: TABLET, hasTouch: true, locale: 'nl-NL', serviceWorkers: 'block' });
  try {
    await context.clock.install({ time: START });
    await context.clock.pauseAt(START + 1000);
    await context.addInitScript(([k, text]) => {
      window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
      window.localStorage.setItem(k, text);
    }, [key, save]);
    await context.addInitScript(script);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => window.__pip, null, { polling: 50 });
    await page.evaluate(() => document.fonts.ready);
    await pass(page, 2000);
    await page.evaluate(() => document.querySelector('[data-key="play"]').click());
    await pass(page, 9000);
    const title = await page.evaluate(() => window.__pip.level?.() ?? Number(/\d+$/.exec(document.querySelector('.play-top h1')?.textContent ?? '')?.[0]));
    if (title !== level) throw new Error(`asked for level ${level}, the game is at ${title || 'none'}`);
    const sums = await page.evaluate(() => window.__clarity());
    if (shot) writeFileSync(shot, await page.screenshot());
    if (errors.length) throw new Error(errors.join('; '));
    return sums;
  } finally {
    await context.close();
  }
}

/** The sums of every level of the checkout in `dir`, by `quality level n`. */
export async function sumsOf(browser, dir, game, { folder = null, label = '', qualities = QUALITIES } = {}) {
  const { board, clarity } = GAMES[game];
  const out = mkdtempSync(join(tmpdir(), 'pips-clarity-'));
  let server = null;
  try {
    buildGame(dir, out);
    server = await preview({ configFile: false, root: dir, base: './', logLevel: 'error', build: { outDir: out }, preview: { port: 0 } });
    const lib = (path) => import(pathToFileURL(join(dir, path)));
    const { LEVELS } = await lib('src/levels/index.js');
    const { exportSave } = await lib('src/platform/store.js');
    const script = await pageScript();
    const result = {};
    for (const quality of qualities) {
      for (const level of clarity) {
        const solved = LEVELS.filter((one) => one.id < level).map((one) => one.id);
        const save = exportSave({ solved, soundChosen: true, muted: true, calm: true, quality });
        const shot = folder && join(folder, `${game}-${quality}-${level}-${label}.png`);
        result[`${quality} level ${level}`] = await play(browser, server.resolvedUrls.local[0], { script, key: board.save, save, level, shot });
      }
    }
    return result;
  } finally {
    server?.httpServer.close();
    rmSync(out, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [oldDir, newDir, game, folder] = process.argv.slice(2);
  if (!game || !GAMES[game]?.clarity) {
    console.error('usage: npm run clarity -- <old checkout> <new checkout> <game> [pictures folder]');
    process.exit(2);
  }
  if (folder) mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const before = await sumsOf(browser, resolve(oldDir), game, { folder, label: 'old' });
    const after = await sumsOf(browser, resolve(newDir), game, { folder, label: 'new' });
    const said = table(before, after);
    console.log(said);
    if (folder) writeFileSync(join(folder, `${game}.md`), said);
    const worse = fallen(before, after);
    for (const line of worse) console.log(`worse: ${line}`);
    process.exitCode = worse.length ? 1 : 0;
  } finally {
    await browser.close();
  }
}
