/**
 * The pictures of a game's map: each of its places without its sky, and Pip as
 * he is, drawn by the game's own code in a browser. They go beside a style sheet
 * that puts them on the walk (src/ui/walk/walk.css).
 *
 * Run: npm run map -- <game checkout>
 *
 * The game says what to draw in `tools/map-scenes.js`:
 *   export const map = { folder: 'src/…', places: ['meadow', …] };   `wide?`: narrower for many places
 *   export async function place(name, canvas)  -> { renderer, scene, camera, sky, behind }
 *                                              sky: over the last hills; behind: low down, between
 *                                              trunks and peaks (both '#rrggbb')
 *                                              `ground?`: under its foot, where the colour that
 *                                              most of the picture has there is not the one
 *                                              `foot: false`: it does not fade into that colour
 *   export async function pip(canvas)          -> { renderer, scene, camera }
 * and if the map shows loose things as well, or has a Pip of its own:
 *   map.things = { island: 340, … }            how wide each of them is
 *   export async function thing(name, canvas)  -> { renderer, scene, camera }
 *                                              `edge: { colour, wide }`: a line round its outline
 *   map.pip = false                            no picture of Pip
 *   map.budget = 400                           KB, where so many pictures need more than 300
 * with only what belongs in the picture visible. The canvas is 1024x768 CSS px.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { sheetOf } from './css.mjs';
import { shot } from './shot.js';

/** A place picture is this wide unless the game says less, Pip this wide at most; seven places stay near 250 KB. */
const WIDE = { place: 1152, pip: 240 };
const QUALITY = { place: 0.72, thing: 0.72, pip: 0.85 };
/** The share of a place picture that fades into its ground colour. */
const FADE = 0.08;
const BUDGET_KB = 300;
/** The game's own, as its page asks for it. */
const SCENES = '/tools/map-scenes.js';

const BLANK = `<!doctype html><meta charset="utf-8">
<style>body { margin: 0 } canvas { display: block; width: 1024px; height: 768px }</style><canvas></canvas>`;

/** An empty page inside the game's checkout, so that its imports resolve as its own. */
const blankPage = {
  name: 'map-page',
  configureServer(server) {
    server.middlewares.use('/__map.html', (request, response) => response.writeHead(200, { 'content-type': 'text/html' }).end(BLANK));
  },
};

const dir = process.argv[2] && resolve(process.argv[2]);
if (!dir) {
  console.error('Run: npm run map -- <game checkout>');
  process.exit(1);
}

const server = await createServer({
  configFile: false, root: dir, logLevel: 'error', plugins: [blankPage],
  server: { port: 0 }, optimizeDeps: { noDiscovery: true, include: [] },
});
await server.listen();
const url = `${server.resolvedUrls.local[0]}__map.html`;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });

/** One thing of the map, in a page of its own. */
async function take(name, kind, narrow) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const made = await page.evaluate(shot, { scenes: SCENES, name, kind, wide: narrow || WIDE[kind], quality: QUALITY[kind], fade: FADE });
    if (errors.length) throw new Error(`${name}: ${errors.join('; ')}`);
    return { name, ...made };
  } finally {
    await context.close();
  }
}

/** What the game says to draw. Asked in the page: its imports are a browser's. */
async function asked() {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(url);
    return await page.evaluate(async (scenes) => (await import(scenes)).map, SCENES);
  } finally {
    await context.close();
  }
}

try {
  const map = await asked();
  const folder = join(dir, map.folder);
  mkdirSync(folder, { recursive: true });
  const places = [];
  const things = [];
  let total = 0;
  const wanted = [
    ...map.places.map((name) => [name, 'place', map.wide]),
    ...Object.entries(map.things ?? {}).map(([name, wide]) => [name, 'thing', wide]),
    ...(map.pip === false ? [] : [['pip', 'pip']]),
  ];
  for (const [name, kind, wide] of wanted) {
    const picture = await take(name, kind, wide);
    const bytes = Buffer.from(picture.data.split(',')[1], 'base64');
    writeFileSync(join(folder, `${name}.webp`), bytes);
    total += bytes.length;
    console.log(`${name}: ${picture.width}x${picture.height}, ${Math.round(bytes.length / 1024)} KB${picture.ground ? `, ground ${picture.ground}` : ''}`);
    if (kind === 'place') places.push(picture);
    if (kind === 'thing') things.push(picture);
  }
  writeFileSync(join(folder, 'places.css'), sheetOf(places, { things, pip: map.pip !== false }));
  console.log(`together ${Math.round(total / 1024)} KB in ${map.folder}`);
  const budget = map.budget ?? BUDGET_KB;
  if (total > budget * 1024) throw new Error(`more than ${budget} KB: the map is loaded and kept offline as a whole`);
} finally {
  await browser.close();
  await server.close();
}
