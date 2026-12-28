/**
 * @file Redraws everything that comes from a game's drawings: the drawings and the launch image links
 * in index.html, favicon.svg, the install icons and the launch images; then the pictures of the game.
 * A launch image is a picture of the loading screen itself, so that the one passes into the other
 * without a jump. `playwright` is the game's own.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

/** @returns {Promise<Buffer>} the SVG as a square PNG; the corners stay see-through */
async function draw(browser, svg, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  const png = await page.screenshot({ omitBackground: true });
  await page.close();
  return png;
}

/**
 * @param {{ root: string, iconSvg: Function, LAUNCH: { view: object, ratio: number, file: string }[],
 *   withDrawings: (html: string) => string, maskable?: object, takeScreenshots?: (root: string) => Promise<number> }} game
 *   `root`: the game's folder; `iconSvg`, `LAUNCH` and `withDrawings`: its drawings (tools/brand/art.mjs);
 *   `maskable`: what `iconSvg` is asked for the icon that a launcher may cut.
 * @returns {Promise<number | undefined>} what `takeScreenshots` gave
 */
export async function makeImages({ root, iconSvg, LAUNCH, withDrawings, maskable = { maskable: true }, takeScreenshots }) {
  const publicDir = join(root, 'public');
  const htmlFile = join(root, 'index.html');
  const html = withDrawings(readFileSync(htmlFile, 'utf8'));
  writeFileSync(htmlFile, html);
  writeFileSync(join(publicDir, 'favicon.svg'), iconSvg({ rounded: true }));
  mkdirSync(join(publicDir, 'icons'), { recursive: true });

  const browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  const rounded = iconSvg({ rounded: true });
  const cut = iconSvg(maskable);
  for (const size of [192, 512]) {
    writeFileSync(join(publicDir, `icons/icon-${size}.png`), await draw(browser, rounded, size));
    writeFileSync(join(publicDir, `icons/icon-maskable-${size}.png`), await draw(browser, cut, size));
  }
  writeFileSync(join(publicDir, 'icons/apple-touch-icon.png'), await draw(browser, iconSvg(), 180));

  // The loading screen alone: no scripts, and nothing moving.
  const still = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
  rmSync(join(publicDir, 'splash'), { recursive: true, force: true });
  mkdirSync(join(publicDir, 'splash'));
  for (const { view, ratio, file } of LAUNCH) {
    const context = await browser.newContext({ viewport: view, deviceScaleFactor: ratio, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.setContent(still);
    await page.screenshot({ path: join(publicDir, file) });
    await context.close();
  }
  await browser.close();
  const shots = await takeScreenshots?.(root);
  console.log(`Drew 5 icons, favicon.svg and ${LAUNCH.length} launch images${shots === undefined ? '.' : `, and took ${shots} pictures of the game.`}`);
  return shots;
}
