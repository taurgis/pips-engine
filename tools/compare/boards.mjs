/**
 * Pictures of a game as it is played: the start screen and three levels with
 * different places (games.json), at Balanced and on Battery saver. The clock is
 * the browser's own stand-in and only goes when told, so two checkouts that
 * draw the same give the same pixels. Counted along: draw calls, triangles,
 * programs, programs built during play, and the bytes a picture throws away.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { preview } from 'vite';
import { GAMES } from '../games.mjs';
import { counting } from './counting.js';
import { MOVES } from './moves.mjs';

const QUALITIES = ['balanced', 'saver'];
const SCREEN = { width: 375, height: 667 };
/** The same moment on every run. */
export const START = Date.parse('2026-06-01T10:00:00Z');
/** Milliseconds of game time: to draw the start screen, until the level stands, and into the move. */
const HOME_MS = 2000;
const LEVEL_MS = 8000;
const MOVE_MS = 700;
const AFTER_MS = 2000;

/** Built by the game's own tools, into a folder of its own. */
export function buildGame(dir, out) {
  execFileSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'] });
}

/** Game time goes on, picture by picture; a real moment in between lets files arrive. */
export async function pass(page, ms) {
  for (let left = ms; left > 0; left -= 250) await page.clock.runFor(Math.min(250, left));
}

/** What is on every canvas that can be seen, and what one second of it costs. */
const canvases = (page) => page.evaluate(() => [...document.querySelectorAll('canvas')]
  .filter((canvas) => canvas.getClientRects().length && canvas.width > 1 && window.getComputedStyle(canvas).visibility !== 'hidden')
  .map((canvas, i) => {
    const bare = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height });
    const data = canvas.toDataURL();
    // A canvas with nothing on it yet says nothing.
    return data === bare.toDataURL() ? null : [canvas.id || canvas.className || `canvas ${i}`, data];
  })
  .filter(Boolean));

async function cost(page, session) {
  await page.evaluate(() => Object.assign(window.__counts, { calls: 0, triangles: 0, frames: new Set() }));
  await session.send('HeapProfiler.startSampling', {
    samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true,
  });
  await pass(page, 1000);
  const { profile } = await session.send('HeapProfiler.stopSampling');
  const bytes = (node) => node.selfSize + node.children.reduce((sum, child) => sum + bytes(child), 0);
  const { calls, triangles, frames } = await page.evaluate(() => ({ ...window.__counts, frames: window.__counts.frames.size }));
  const each = Math.max(1, frames);
  return { calls: Math.round(calls / each), triangles: Math.round(triangles / each), litter: Math.round(bytes(profile.head) / each / 1024) };
}

/** One level at one quality: its pictures and counts. */
async function play(browser, url, { game, dir, quality, level, save }) {
  const context = await browser.newContext({ viewport: SCREEN, hasTouch: true, locale: 'nl-NL', serviceWorkers: 'block' });
  try {
    // The clock first, so that counting.js finds the stand-in.
    await context.clock.install({ time: START });
    await context.clock.pauseAt(START + 1000);
    await context.addInitScript(counting, { key: GAMES[game].board.save, save });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => window.__pip, null, { polling: 50 });
    await page.evaluate(() => document.fonts.ready);
    await pass(page, HOME_MS);
    const pictures = {};
    const keep = async (moment) => {
      for (const [canvas, data] of await canvases(page)) pictures[`${quality} level ${level.id} ${moment} ${canvas}`] = data;
    };
    await keep('start screen');
    await page.evaluate(() => { window.__dealAnew(); document.querySelector('[data-key="play"]').click(); });
    await pass(page, LEVEL_MS);
    const title = await page.evaluate(() => window.__pip.level?.() ?? Number(/\d+$/.exec(document.querySelector('.play-top h1')?.textContent ?? '')?.[0]));
    if (title !== level.id) throw new Error(`asked for level ${level.id}, the game is at ${title || 'none'}`);
    await keep('stands');
    const session = await context.newCDPSession(page);
    const counts = await cost(page, session);
    const before = await page.evaluate(() => window.__counts.programs);
    await page.evaluate(() => window.__dealAnew());
    await MOVES[game](page, level, (path) => import(pathToFileURL(join(dir, path))));
    await pass(page, MOVE_MS);
    await keep('moving');
    await pass(page, AFTER_MS);
    const programs = await page.evaluate(() => window.__counts.programs);
    if (errors.length) throw new Error(errors.join('; '));
    return { pictures, counts: { ...counts, programs, later: programs - before } };
  } finally {
    await context.close();
  }
}

/**
 * All pictures and counts of the checkout in `dir`.
 * @returns {Promise<{ pictures: Record<string, string>, counts: Record<string, Record<string, number>> }>}
 */
export async function boardsOf(browser, dir, game) {
  const { board } = GAMES[game];
  const out = mkdtempSync(join(tmpdir(), 'pips-board-'));
  let server = null;
  try {
    buildGame(dir, out);
    server = await preview({ configFile: false, root: dir, base: './', logLevel: 'error', build: { outDir: out }, preview: { port: 0 } });
    const lib = (path) => import(pathToFileURL(join(dir, path)));
    const { LEVELS } = await lib('src/levels/index.js');
    const { exportSave } = await lib('src/platform/store.js');
    const result = { pictures: {}, counts: {} };
    for (const quality of QUALITIES) {
      for (const id of board.levels) {
        const level = LEVELS.find((one) => one.id === id);
        const solved = LEVELS.filter((one) => one.id < id).map((one) => one.id);
        const save = exportSave({ solved, soundChosen: true, muted: true, quality });
        const made = await play(browser, server.resolvedUrls.local[0], { game, dir, quality, level, save });
        Object.assign(result.pictures, made.pictures);
        result.counts[`${quality} level ${id}`] = made.counts;
      }
    }
    return result;
  } finally {
    server?.httpServer.close();
    rmSync(out, { recursive: true, force: true });
  }
}
