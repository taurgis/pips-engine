/**
 * Pictures of two checkouts of a game, side by side: moving code into the engine
 * changes no pixel (docs/plan.md, rule 3). Each checkout is built with a page of
 * probes.js that draws with the game's own imports, and the pictures are compared
 * to the last pixel. Both need their node_modules.
 *
 * Run: npm run compare -- <old checkout> <new checkout> <game> [pictures folder]
 */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build, preview } from 'vite';
import { GAMES } from '../games.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const ENTRY = 'engine-probe';
const PAGE = '<!doctype html><html lang="en" translate="no"><head><meta charset="UTF-8"><meta name="google" content="notranslate">'
  + `<title>probe</title></head><body><script type="module" src="./${ENTRY}.js"></script></body></html>`;

/** Builds the probe page inside `dir`, with that checkout's own modules, and opens it. */
async function picturesOf(browser, dir, game) {
  const out = mkdtempSync(join(tmpdir(), 'pips-probe-'));
  const files = [`${ENTRY}.html`, `${ENTRY}.js`].map((name) => join(dir, name));
  if (files.some((file) => existsSync(file))) throw new Error(`${dir} already has an ${ENTRY} file`);
  let server = null;
  try {
    writeFileSync(files[0], PAGE);
    const { pip, materials } = GAMES[game];
    writeFileSync(files[1], `import { createPip } from '${pip}';\nimport * as materials from '${materials}';\n`
      + `import { probe } from '/engine-probes.js';\nprobe({ createPip, materials });\n`);
    copyFileSync(join(here, 'probes.js'), join(dir, 'engine-probes.js'));
    const options = { configFile: false, root: dir, base: './', logLevel: 'error', resolve: { dedupe: ['three'] } };
    await build({ ...options, publicDir: false, build: { outDir: out, emptyOutDir: true, rolldownOptions: { input: files[0] } } });
    server = await preview({ ...options, build: { outDir: out }, preview: { port: 0 } });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`${server.resolvedUrls.local[0]}${ENTRY}.html`);
    await page.waitForFunction('window.pictures || window.failed', null, { timeout: 600000 });
    const pictures = await page.evaluate('window.pictures');
    await page.close();
    if (!pictures || errors.length) throw new Error(`the probe failed in ${dir}: ${errors.join('; ')}`);
    return pictures;
  } finally {
    server?.httpServer.close();
    for (const file of [...files, join(dir, 'engine-probes.js')]) rmSync(file, { force: true });
    rmSync(out, { recursive: true, force: true });
  }
}

/** The names of the pictures that differ. With `folder`, both of each are written there. */
export async function compare(oldDir, newDir, game, folder = null) {
  if (!GAMES[game]) throw new Error(`unknown game ${game}: add it to tools/games.json`);
  const browser = await chromium.launch();
  try {
    const before = await picturesOf(browser, resolve(oldDir), game);
    const after = await picturesOf(browser, resolve(newDir), game);
    const names = Object.keys(before);
    if (!names.length || new Set(Object.values(before)).size < 2) throw new Error('the probe drew nothing to compare');
    const differ = [...new Set([...names, ...Object.keys(after)])].filter((name) => before[name] !== after[name]);
    if (folder) {
      mkdirSync(folder, { recursive: true });
      for (const name of differ.length ? differ : names.filter((n) => n.startsWith('balanced idle'))) {
        for (const [label, set] of [['old', before], ['new', after]]) {
          if (set[name]) writeFileSync(join(folder, `${name.replaceAll(' ', '-')}-${label}.png`), Buffer.from(set[name].split(',')[1], 'base64'));
        }
      }
    }
    return { differ, total: names.length };
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [oldDir, newDir, game, folder] = process.argv.slice(2);
  if (!game) {
    console.error('usage: npm run compare -- <old checkout> <new checkout> <game> [pictures folder]');
    process.exit(2);
  }
  const { differ, total } = await compare(oldDir, newDir, game, folder);
  console.log(`${total} pictures of ${game}: ${differ.length} differ${differ.length ? ` (${differ.slice(0, 8).join(', ')})` : ''}`);
  process.exit(differ.length ? 1 : 0);
}
