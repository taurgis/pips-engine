/**
 * A game's own journey and two-tab merge beside what it builds from the engine (D3 of docs/sharing.md): the same
 * answers for random rows of solved levels and random pairs of saves.
 *
 *   node docs/reference/state/compare.mjs <the game before> <the game after> [rows] [pairs]
 *
 * Both are checkouts; the one after needs the engine in its node_modules. A game without levels (no
 * `src/shared/campaign.js` that says `isOpen`) has only its merge compared.
 */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const [before, after, rows = '3000', pairs = '8000'] = process.argv.slice(2);
if (!after) {
  console.error('usage: compare.mjs <the game before> <the game after> [rows] [pairs]');
  process.exit(2);
}
const load = (root, file) => (existsSync(join(root, file)) ? import(pathToFileURL(resolve(root, file))) : null);

let seed = 20261229;
/** A number from 0 to 1, the same row of them each run. */
const next = () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const whole = (below) => Math.floor(next() * below);
const oneOf = (list) => list[whole(list.length)];
const some = (list, share = next()) => list.filter(() => next() < share);
const numbers = (to) => Array.from({ length: to }, (_, i) => i + 1);

let differences = 0;
const differ = (what, a, b) => {
  if (isDeepStrictEqual(a, b)) return;
  differences += 1;
  if (differences <= 5) console.error(`differs: ${what}\n  before ${JSON.stringify(a)}\n  after  ${JSON.stringify(b)}`);
};

/* ------------------------------------------------------------------ the journey */

const [oldJourney, newJourney] = [await load(before, 'src/shared/campaign.js'), await load(after, 'src/shared/campaign.js')];
let asked = 0;
if (oldJourney?.isOpen) {
  differ('what campaign.js exports', Object.keys(oldJourney).sort(), Object.keys(newJourney).filter((name) => name in oldJourney).sort());
  for (let row = 0; row < Number(rows); row++) {
    // Mostly a child who goes on in order, with some levels left out; sometimes anything.
    const reached = whole(210);
    const solved = next() < 0.7 ? numbers(reached).filter(() => next() > next() * 0.4) : some(numbers(200));
    const count = oneOf([1, 4, 10, 40, 100, 150, 200]);
    for (const name of ['nextLevel', 'otherLevel']) differ(`${name} of row ${row}`, oldJourney[name](solved, count), newJourney[name](solved, count));
    for (let id = 1; id <= 211; id++) {
      differ(`isOpen(${id}) of row ${row}`, oldJourney.isOpen(id, solved), newJourney.isOpen(id, solved));
      asked += 1;
    }
    const level = 1 + whole(200);
    for (const name of ['partOf', 'placeOf']) differ(`${name}(${level})`, oldJourney[name]?.(level), newJourney[name]?.(level));
    const [part, n] = [1 + whole(20), 1 + whole(10)];
    differ(`levelAt(${part}, ${n})`, oldJourney.levelAt(part, n), newJourney.levelAt(part, n));
  }
}

/* ------------------------------------------------------------------ two tabs */

const counts = () => ({ day: oneOf(['2026-12-27', '2026-12-28', '2026-12-29']), seconds: whole(900), bonus: oneOf([0, 15, 30]), levels: whole(9), days: whole(9), sinceBreak: whole(6) });
const tally = () => Object.fromEntries(some(['together', 'order', 'glow', 'sleeper', 'swim'], 0.4).map((name) => [name, whole(4)]));
const places = (of) => Array.from({ length: 6 }, () => (next() < 0.4 ? null : { changed: whole(4), rows: oneOf(['a', 'b']), ...of }));
const photo = () => ({ id: `p${whole(12)}`, at: whole(3) });
const island = () => (next() < 0.3 ? null : {
  park: oneOf(['', 'a', 'b']), yesterday: oneOf([null, 'y']), free: oneOf([null, 'f']), face: whole(3),
  album: Array.from({ length: whole(5) }, photo), help: tally(), guests: tally(), ...(next() < 0.2 && { later: whole(3) }),
});
const FIELDS = {
  solved: () => some(numbers(30), 0.3), feats: () => some(['shortest', 'own', 'crowd', 'chain'], 0.4), kept: () => some(numbers(20), 0.2),
  help: tally, hills: () => places(), mats: () => places({ toys: [] }), islands: () => [island(), island(), island()],
  playToday: counts, muted: () => next() < 0.5, calm: () => next() < 0.5, locale: () => oneOf([null, 'nl', 'en']),
  halfway: () => oneOf([null, { level: 3 }, { level: 7 }]), newest: () => oneOf([null, { part: 1 }, { feat: 'own' }]),
};
const save = () => Object.fromEntries(Object.entries(FIELDS).map(([name, make]) => [name, make()]));
/** The same save with some fields made anew, as a tab leaves it. */
const changed = (base) => Object.fromEntries(Object.entries(base).map(([name, value]) => [name, next() < 0.35 ? FIELDS[name]() : value]));

const [oldMerge, newMerge] = [await load(before, 'src/app/merge-saves.js'), await load(after, 'src/app/merge-saves.js')];
for (let pair = 0; pair < Number(pairs); pair++) {
  const base = save();
  const [ours, theirs] = [changed(base), changed(base)];
  const [a, b] = [oldMerge.mergeSaves(base, ours, theirs), newMerge.mergeSaves(base, ours, theirs)];
  // As text too: the order of the fields is part of what is stored.
  differ(`pair ${pair}`, JSON.stringify(a), JSON.stringify(b));
}

console.log(`${asked} times whether a level is open (${asked ? rows : 0} rows), ${pairs} pairs of tabs: ${differences ? `${differences} DIFFER` : 'the same'}`);
process.exit(differences ? 1 : 0);
