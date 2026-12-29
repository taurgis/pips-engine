/**
 * Pictures of the screen of a level with every card on it, side by side for two
 * checkouts of a game: moving the cards into the engine changes no pixel. Each
 * checkout's own play screen is run on a page of its own, without a board: a card
 * after a level, with a break and with a day that is used up, after more time, a
 * treasure, a finished part, the end of the journey and the offer of sound, in a
 * few languages at two sizes and in a low window.
 *
 * Run: npm run compare:cards -- <old checkout> <new checkout> [pictures folder]
 * Both checkouts need their node_modules.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const SIZES = [{ width: 375, height: 667 }, { width: 1024, height: 768 }, { width: 667, height: 375 }];
const LANGUAGES = ['nl', 'en', 'de', 'fr', 'ru', 'ar', 'ja', 'zh-Hans'];
const FOLDER = 'compare-cards';
const result = (extra = {}) => ({ isNew: true, last: false, rest: null, earned: null, other: 13, ...extra });
/** What is solved, by the name of its pictures. */
const STATES = {
  plain: result(),
  'break': result({ rest: 'break' }),
  tired: result({ rest: 'limit' }),
  treasure: result({ earned: { feat: 'own' } }),
  'tired-treasure': result({ rest: 'limit', earned: { feat: 'own' } }),
  part: result({ earned: { part: 2, set: 2 } }),
  'part-break': result({ rest: 'break', earned: { part: 2, set: 2 } }),
  'part-tired': result({ rest: 'limit', earned: { part: 2, set: 2 } }),
  last: result({ last: true, other: null }),
  'last-break': result({ last: true, other: null, rest: 'break' }),
  end: result({ last: true, other: null, earned: { part: 20, set: 20 } }),
};

const PAGE = `<!doctype html>
<html translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { background: #9cc; } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }</style></head>
<body><div id="ui-root"></div><script type="module" src="./page.js"></script></body></html>`;

const SCRIPT = `import '../src/ui/base/index.css';
import '../src/ui/base/register.js';
import { setLocale } from '../src/i18n/index.js';
import { createPlayUi } from '../src/ui/play/index.js';
import { LEVELS } from '../src/levels/index.js';

const asked = new URLSearchParams(location.search);
setLocale(asked.get('lang'));
const offer = asked.has('offer');
const known = {
  canReadAloud: () => !offer,
  readingSilenced: () => offer,
  leftHanded: () => false,
  skip: () => false,
  canOther: () => true,
  showPart: () => () => {},
  onMoreTime: (goOn) => goOn(),
  known: () => 0,
  // Where something of the board is: a grid of places, for a game that lays things beside them.
  locate: (what) => (Array.isArray(what) ? { x: 60 + what[0] * 60, y: innerHeight * 0.3 + what[1] * 60 }
    : { x: innerWidth / 2, y: innerHeight * (what === 'pip' ? 0.55 : 0.75) }),
  paths: () => [],
};
// A coach is given a copy of these, so every name is there, not only asked for.
for (const name of ('onHome onMap onNext onAgain onOther onHelp onUndo onRedo onRestart onMoon onGo onClear onNudge '
  + 'onKnown onHand onPip onLight onPipSay onSoundOn onReadAloud onMine onHill onShake onChange onWish getHelp getHint helped boardTap').split(' ')) known[name] ??= () => {};
const ui = createPlayUi(document.getElementById('ui-root'), known);
ui.start(LEVELS[11], false, false);
ui.sync?.({ canUndo: true, left: 3, right: 1, homes: 3, open: 1, moon: null, pip: null, drawn: 1, total: 2, ready: false, canRedo: false, inChest: 1, stuck: false, lifted: false });
window.__cards = ui;
document.fonts.ready.then(() => { window.__ready = true; });
`;

/** A server of the checkout's own Vite, with the page of the cards in it. */
async function serve(dir) {
  mkdirSync(join(dir, FOLDER), { recursive: true });
  writeFileSync(join(dir, FOLDER, 'index.html'), PAGE);
  writeFileSync(join(dir, FOLDER, 'page.js'), SCRIPT);
  const { createServer } = await import(pathToFileURL(join(dir, 'node_modules', 'vite', 'dist', 'node', 'index.js')).href);
  const server = await createServer({ root: dir, logLevel: 'error', server: { port: 0, host: '127.0.0.1', hmr: false, watch: null } });
  await server.listen();
  const { port } = server.httpServer.address();
  return {
    url: `http://127.0.0.1:${port}/${FOLDER}/`,
    async close() {
      await server.close();
      rmSync(join(dir, FOLDER), { recursive: true, force: true });
    },
  };
}

/** Every picture of one checkout, by name, and what went wrong on the way. */
async function cardsOf(browser, dir) {
  const server = await serve(dir);
  const pictures = {};
  const problems = [];
  try {
    for (const size of SIZES) {
      for (const lang of LANGUAGES) {
        const context = await browser.newContext({ viewport: size, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
        const page = await context.newPage();
        page.on('pageerror', (error) => problems.push(`${lang}: ${error.message}`));
        const shot = async (name) => {
          // A card's buttons wait a moment before they look as they are.
          await page.waitForTimeout(900);
          pictures[`${size.width}x${size.height}-${lang}-${name}`] = await page.screenshot({ animations: 'disabled' });
        };
        const open = async (query) => {
          await page.goto(`${server.url}?lang=${lang}${query}`);
          await page.waitForFunction(() => window.__ready, null, { timeout: 60_000 });
        };
        for (const [name, solved] of Object.entries(STATES)) {
          await open('');
          await page.evaluate((given) => {
            window.__cards.solved(given);
            // A game may count the wait before a card answers on its own clock.
            for (let i = 0; i < 4; i += 1) window.__cards.update?.(1);
          }, solved);
          await shot(name);
          if (solved.rest === 'limit') {
            await page.waitForTimeout(900);
            // As a key presses it: a card may lie partly off a low screen.
            await page.locator('[data-key="more-time"]').dispatchEvent('click');
            await shot(`${name}-more`);
          }
        }
        await open('&offer');
        await page.evaluate(() => (window.__cards.pipSays ?? window.__cards.pipSaysAfter)('play.tired'));
        await shot('bubble');
        const bubble = page.locator('.play-bubble');
        if (await bubble.isVisible()) {
          await page.waitForTimeout(700);
          await bubble.click({ force: true });
          await shot('offer');
        }
        await context.close();
      }
    }
  } finally {
    await server.close();
  }
  return { pictures, problems };
}

/** The names of the pictures that differ. With `folder`, both of each are written there. */
export async function compareCards(oldDir, newDir, folder = null) {
  // Without these, a corner of a button now and then comes out a shade different from one run to the next.
  const browser = await chromium.launch({ args: ['--disable-partial-raster', '--disable-skia-runtime-opts', '--disable-gpu'] });
  try {
    const [before, after] = await Promise.all([oldDir, newDir].map((dir) => cardsOf(browser, resolve(dir))));
    const names = [...new Set([...Object.keys(before.pictures), ...Object.keys(after.pictures)])];
    const differ = names.filter((name) => !before.pictures[name] || !after.pictures[name] || !before.pictures[name].equals(after.pictures[name]));
    if (folder) {
      mkdirSync(folder, { recursive: true });
      // Nothing differs: every state once all the same, to see that there was something to compare.
      for (const name of differ.length ? differ : names.filter((one) => /^(375x667-nl|1024x768-de)-/.test(one))) {
        if (before.pictures[name]) writeFileSync(join(folder, `${name}.old.png`), before.pictures[name]);
        if (after.pictures[name]) writeFileSync(join(folder, `${name}.new.png`), after.pictures[name]);
      }
    }
    return { differ, total: names.length, problems: [...new Set([...before.problems.map((p) => `old ${p}`), ...after.problems.map((p) => `new ${p}`)])] };
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [oldDir, newDir, folder] = process.argv.slice(2);
  if (!newDir) {
    console.error('usage: npm run compare:cards -- <old checkout> <new checkout> [pictures folder]');
    process.exit(2);
  }
  const { differ, total, problems } = await compareCards(oldDir, newDir, folder);
  console.log(`${differ.length} of ${total} screens differ${differ.map((name) => `\n  ${name}`).join('')}`);
  if (problems.length) console.log(`errors:\n  ${problems.join('\n  ')}`);
  process.exit(differ.length || problems.length ? 1 : 0);
}
