/**
 * The test that draws: opens the sheet of materials and figures (sheet.js) and
 * the pages of the gallery in real browsers. Red when a shader is refused, a
 * picture is empty, or a cell no longer looks as expected.json says.
 *
 * Run: npm run draw [-- chromium webkit] [--update]
 * `--update` writes expected.json anew from the first browser, for a change of
 * look that is meant. PIP_SHOTS=<folder> keeps a picture of what went wrong.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';
import { build, preview } from 'vite';
import { judge } from './judge.js';

const BROWSERS = { chromium, webkit };
/** Draw in software everywhere, so that a machine with a graphics card sees what GitHub's sees. */
const LAUNCH = { chromium: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }, webkit: {} };
/** The cells that `?break=figures` spoils (sheet.js): each has to be named, and no other. */
const SPOILED = ['balanced boned shadow', 'balanced instanced', 'balanced pip cheer', 'balanced plain', 'balanced tinted'];

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '..', '..');
const expectedFile = join(here, 'expected.json');

const args = process.argv.slice(2);
const update = args.includes('--update');
const named = args.filter((arg) => arg !== '--update');
const unknown = named.filter((name) => !BROWSERS[name]);
if (unknown.length) {
  console.error(`usage: npm run draw -- [chromium] [webkit] [--update]; not: ${unknown.join(' ')}`);
  process.exit(2);
}

/** Builds a site into a folder of its own and serves it. */
async function serve(config, out) {
  await build({ ...config, logLevel: 'error', build: { ...config.build, outDir: out, emptyOutDir: true } });
  return preview({ ...config, logLevel: 'error', build: { outDir: out }, preview: { port: 0 } });
}

/** A page, and everything it complains of. */
async function open(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    const text = message.text();
    // Three.js and our light warn where they give up.
    if (message.type() === 'error' || (message.type() === 'warning' && /THREE\.|Toon shading/.test(text))) problems.push(text.slice(0, 300));
  });
  await page.goto(url);
  return { context, page, problems };
}

async function sheet(browser, url) {
  const { context, page, problems } = await open(browser, url);
  await page.waitForFunction('window.drawn || window.failed', null, { timeout: 600_000 });
  const drawn = await page.evaluate(() => window.drawn);
  await context.close();
  if (!drawn) throw new Error(`the sheet did not draw: ${problems.join('; ')}`);
  return { ...drawn, problems };
}

/** Which part of each still and canvas of the gallery is not its background. Runs in the page. */
function galleryShares() {
  const share = (source, width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const paint = canvas.getContext('2d');
    paint.drawImage(source, 0, 0, width, height);
    const { data } = paint.getImageData(0, 0, width, height);
    let drawn = 0;
    // Against the first pixel, a corner: nothing stands there.
    for (let i = 0; i < data.length; i += 4) {
      if ([0, 1, 2, 3].some((c) => Math.abs(data[i + c] - data[c]) > 12)) drawn++;
    }
    return drawn / (width * height);
  };
  const stills = [...document.querySelectorAll('#sheet img')];
  return {
    stills: stills.map((image) => ({ name: image.alt, share: share(image, 140, 140) })),
    different: new Set(stills.map((image) => image.src)).size,
    live: share(document.getElementById('live'), 200, 200),
    board: share(document.getElementById('board'), 200, 100),
    status: document.getElementById('status').textContent,
  };
}

async function gallery(browser, url) {
  const wrong = [];
  const first = await open(browser, url);
  await first.page.waitForFunction(() => {
    const images = [...document.querySelectorAll('#sheet img')];
    return images.length > 0 && images.every((image) => image.complete);
  }, null, { timeout: 120_000 });
  // A few pictures of the live Pip.
  await first.page.waitForTimeout(1000);
  const shares = await first.page.evaluate(galleryShares);
  for (const still of shares.stills) if (still.share < 0.03) wrong.push(`${still.name}: the still is empty`);
  if (shares.different < shares.stills.length - 1) wrong.push(`only ${shares.different} of ${shares.stills.length} stills differ`);
  if (shares.live < 0.01) wrong.push('the live Pip is not drawn');
  if (shares.board < 0.01) wrong.push('the board is not drawn');
  if (shares.status) wrong.push(`the page says: ${shares.status}`);
  wrong.push(...first.problems);
  await first.context.close();
  const device = await open(browser, `${url}device/`);
  await device.page.waitForLoadState('networkidle');
  wrong.push(...device.problems.map((problem) => `device page: ${problem}`));
  await device.context.close();
  return wrong.map((line) => `gallery: ${line}`);
}

/** Everything one browser has to say against the engine; empty when all is well. */
async function check(name, urls) {
  const started = Date.now();
  const browser = await BROWSERS[name].launch(LAUNCH[name]);
  try {
    const wrong = [];
    const drawn = await sheet(browser, urls.sheet);
    for (const said of drawn.refused) wrong.push(`a shader is refused: ${said}`);
    if (drawn.glError) wrong.push(`WebGL error ${drawn.glError}`);
    wrong.push(...drawn.problems);
    // A few pixels may fall on the very edge of a stroke.
    if (!(drawn.faceTwin <= 20)) wrong.push(`face-flat.js paints ${drawn.faceTwin} pixels of his face otherwise than face-paint.js`);
    const { programs, late } = drawn.compiled;
    if (!programs || late) wrong.push(`engine.compile() made ${programs} programs and the first picture ${late} more`);
    if (update) {
      if (wrong.length) throw new Error(`not written: ${wrong.join('; ')}`);
      const lines = Object.entries(drawn.cells).map(([cell, found]) => `  ${JSON.stringify(cell)}: ${JSON.stringify(found)}`);
      writeFileSync(expectedFile, `{\n${lines.join(',\n')}\n}\n`);
      console.log(`${name}: wrote expected.json, ${lines.length} cells`);
      return [];
    }
    const expected = JSON.parse(readFileSync(expectedFile, 'utf8'));
    const { wrong: cells, worst } = judge(expected, drawn.cells);
    for (const [cell, said] of cells) wrong.push(`${cell}: ${said}`);

    // The test tests itself: broken on purpose, it has to say so.
    const shader = await sheet(browser, `${urls.sheet}?break=shader`);
    // The ink line has a shader of its own and still draws: a figure without its body is a dark shape.
    const flagged = judge(drawn.cells, shader.cells).wrong;
    // The break is in the toon light. A burst, the far land, motes, shafts and the shade on the ground are drawn without
    // light, so they may stand.
    const lit = Object.keys(drawn.cells).filter((cell) => !/ (burst|far land|motes|contact shade|shafts)/.test(cell));
    if (!shader.refused.length || lit.some((cell) => !flagged.has(cell))) wrong.push('the test is blind: a shader that does not compile went unnoticed');
    const spoiled = await sheet(browser, `${urls.sheet}?break=figures`);
    // Against this browser's own good run, so that only the faults count.
    const noticed = [...judge(drawn.cells, spoiled.cells).wrong.keys()].sort();
    if (noticed.join() !== SPOILED.join()) wrong.push(`the test is blind: spoiled ${SPOILED.join(', ')}; noticed ${noticed.join(', ') || 'nothing'}`);

    // A link refused once: the engine tries again, and every cell is drawn as before.
    const again = await sheet(browser, `${urls.sheet}?break=link`);
    const lost = [...judge(drawn.cells, again.cells).wrong.keys()];
    if (!again.linksRefused) wrong.push('the test is blind: no link was refused');
    for (const said of again.refused) wrong.push(`refused twice: ${said}`);
    if (lost.length) wrong.push(`after a second link, not drawn as before: ${lost.join(', ')}`);

    wrong.push(...await gallery(browser, urls.gallery));
    console.log(`${name}: ${Object.keys(drawn.cells).length} cells, largest step from expected.json ${worst} of 255, `
      + `${Math.round((Date.now() - started) / 1000)} s`);
    if (wrong.length && process.env.PIP_SHOTS) {
      mkdirSync(process.env.PIP_SHOTS, { recursive: true });
      writeFileSync(join(process.env.PIP_SHOTS, `${name}.json`), JSON.stringify(drawn.cells));
    }
    return wrong;
  } finally {
    await browser.close();
  }
}

const work = mkdtempSync(join(tmpdir(), 'pips-draw-'));
const servers = [];
let failed = false;
try {
  servers.push(await serve({ configFile: false, root: here, base: './', publicDir: false, build: { target: ['es2021', 'safari15'] } }, join(work, 'sheet')));
  servers.push(await serve({ configFile: join(root, 'vite.config.js') }, join(work, 'gallery')));
  const urls = { sheet: servers[0].resolvedUrls.local[0], gallery: servers[1].resolvedUrls.local[0] };
  for (const name of named.length ? named : ['chromium']) {
    const wrong = await check(name, urls);
    for (const line of wrong) console.error(`${name}: ${line}`);
    failed ||= wrong.length > 0;
    if (update) break;
  }
} finally {
  for (const server of servers) server.httpServer.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed ? 'DRAW TEST FAILED' : 'DRAW TEST OK');
process.exit(failed ? 1 : 0);
