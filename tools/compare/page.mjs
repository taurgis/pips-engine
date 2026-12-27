/** A page of our own inside a checkout of a game, built with that checkout's own modules. */
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url));
const ENTRY = 'engine-probe';
const PAGE = '<!doctype html><html lang="en" translate="no"><head><meta charset="UTF-8"><meta name="google" content="notranslate">'
  + `<title>probe</title></head><body><script type="module" src="./${ENTRY}.js"></script></body></html>`;

/**
 * Builds a probe page inside `dir` and returns what it leaves in `window[result]`.
 * `entry` is the source of the page's module, `copy` a file of this folder that
 * the module imports as `/engine-<name>`. `also`: a file from anywhere, imported
 * as `/engine-also.js`. A page that fails sets `window.failed`.
 */
export async function resultOf(browser, dir, { entry, copy, result, also = null }) {
  const out = mkdtempSync(join(tmpdir(), 'pips-probe-'));
  const files = [`${ENTRY}.html`, `${ENTRY}.js`, `engine-${copy}`, ...(also ? ['engine-also.js'] : [])].map((name) => join(dir, name));
  if (files.some((file) => existsSync(file))) throw new Error(`${dir} already has an ${ENTRY} file`);
  let server = null;
  try {
    writeFileSync(files[0], PAGE);
    writeFileSync(files[1], entry);
    copyFileSync(join(here, copy), files[2]);
    if (also) copyFileSync(also, files[3]);
    const options = { configFile: false, root: dir, base: './', logLevel: 'error', resolve: { dedupe: ['three'] } };
    await build({ ...options, publicDir: false, build: { outDir: out, emptyOutDir: true, rolldownOptions: { input: files[0] } } });
    server = await preview({ ...options, build: { outDir: out }, preview: { port: 0 } });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`${server.resolvedUrls.local[0]}${ENTRY}.html`);
    await page.waitForFunction(`window.${result} || window.failed`, null, { timeout: 600000 });
    const value = await page.evaluate(`window.${result}`);
    await page.close();
    if (!value || errors.length) throw new Error(`the probe failed in ${dir}: ${errors.join('; ')}`);
    return value;
  } finally {
    server?.httpServer.close();
    for (const file of files) rmSync(file, { force: true });
    rmSync(out, { recursive: true, force: true });
  }
}
