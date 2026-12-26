/** @file Put the built games side by side in one folder, with a start page: what the app carries. */
import { cp, mkdir, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const [from, to] = process.argv.slice(2);
const GAMES = ['pips-pocket-forts', 'pips-wind-ups', 'pips-fireflies', 'pips-starfish', 'pips-penguins', 'pips-burrow'];
// Only of use on the web: the worker, the install window, launch images, source maps.
const WEB_ONLY = /(\.map|\/sw\.js|dist\/workbox-[^/]*\.js|\/manifest\.webmanifest|\/splash|\/screenshots|\/icon-maskable-[^/]*)$/;

await rm(to, { recursive: true, force: true });
await mkdir(to, { recursive: true });
for (const game of GAMES) {
  await cp(join(from, game, 'dist'), join(to, game), { recursive: true, filter: (path) => !WEB_ONLY.test(path) });
  const page = join(to, game, 'index.html');
  const html = (await readFile(page, 'utf8'))
    .replace(/<link rel="manifest"[^>]*>/, '')
    .replace(/\s*<link rel="apple-touch-startup-image"[^>]*>/g, '');
  await writeFile(page, html);
}
const cards = GAMES.map((game) => `<a href="${game}/index.html"><img src="${game}/icons/icon-512.png" alt="${game}"></a>`).join('\n');
await writeFile(join(to, 'index.html'), `<!doctype html><html lang="en" translate="no"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>body{margin:0;min-height:100vh;display:flex;flex-wrap:wrap;gap:20px;align-content:center;justify-content:center;background:#f6e2bd}
img{width:min(38vw,200px);border-radius:22%;display:block}</style>
${cards}</html>`);
console.log(`${(await readdir(to)).length - 1} games in ${to}`);
