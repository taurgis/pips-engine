/**
 * Pictures of two checkouts of a game, side by side: moving code into the engine
 * changes no pixel (docs/plan.md, rule 3). Each checkout is built with a page of
 * probes.js that draws Pip, and a game's guests, with the game's own imports, and is played through a
 * few levels (boards.mjs). The pictures are compared to the last pixel. Both
 * need their node_modules.
 *
 * Run: npm run compare -- <old checkout> <new checkout> <game> [pictures folder]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { GAMES } from '../games.mjs';
import { boardsOf } from './boards.mjs';
import { countsTable, risen } from './counts.mjs';
import { resultOf } from './page.mjs';

/** Builds the probe page inside `dir`, with that checkout's own modules, and opens it. */
function picturesOf(browser, dir, game) {
  const { pip, materials, guests } = GAMES[game];
  const entry = `import { createPip } from '${pip}';\nimport * as materials from '${materials}';\n`
    + (guests ? `import * as guests from '${guests}';\n` : 'const guests = null;\n')
    + `import { probe } from '/engine-probes.js';\nprobe({ createPip, materials, guests });\n`;
  return resultOf(browser, dir, { entry, copy: 'probes.js', result: 'pictures' });
}

/** Pip's pictures, those of the guests and those of the game's boards, of one checkout. */
async function allOf(browser, dir, game) {
  const pip = await picturesOf(browser, dir, game);
  if (!Object.keys(pip).length || new Set(Object.values(pip)).size < 2) throw new Error('the probe drew nothing to compare');
  const boards = GAMES[game].board ? await boardsOf(browser, dir, game) : { pictures: {}, counts: {} };
  return { pictures: { ...pip, ...boards.pictures }, counts: boards.counts };
}

/**
 * The names of the pictures that differ, and the counts that rose. With `folder`,
 * both of each differing picture are written there, and the table of counts.
 */
export async function compare(oldDir, newDir, game, folder = null) {
  if (!GAMES[game]) throw new Error(`unknown game ${game}: add it to tools/games.json`);
  const browser = await chromium.launch();
  try {
    const before = await allOf(browser, resolve(oldDir), game);
    const after = await allOf(browser, resolve(newDir), game);
    const names = [...new Set([...Object.keys(before.pictures), ...Object.keys(after.pictures)])];
    const differ = names.filter((name) => before.pictures[name] !== after.pictures[name]);
    if (folder) {
      mkdirSync(folder, { recursive: true });
      // Nothing differs: a few pictures all the same, to see that there was something to compare.
      for (const name of differ.length ? differ : names.filter((n) => /^balanced (idle|level .* stands)/.test(n))) {
        for (const [label, set] of [['old', before], ['new', after]]) {
          const data = set.pictures[name];
          if (data) writeFileSync(join(folder, `${name.replaceAll(' ', '-')}-${label}.png`), Buffer.from(data.split(',')[1], 'base64'));
        }
      }
      writeFileSync(join(folder, 'counts.md'), countsTable(before.counts, after.counts));
    }
    return { differ, total: names.length, up: risen(before.counts, after.counts) };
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
  const { differ, total, up } = await compare(oldDir, newDir, game, folder);
  console.log(`${total} pictures of ${game}: ${differ.length} differ${differ.length ? ` (${differ.slice(0, 8).join(', ')})` : ''}`);
  for (const line of up) console.log(`up by more than a tenth: ${line}`);
  process.exit(differ.length ? 1 : 0);
}
