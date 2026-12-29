/**
 * @file Saves for the pictures of a game that is a park and has no levels (`screens.park` in games.json): one with
 * a park, built with the checkout's own modules, and one of which today's play time is used up.
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** A few rides and things on the first island, by the place they are put. */
const RIDES = [['carousel', 28, 40], ['teacups', 37, 40], ['sunflower-wheel', 39, 47]];
const THINGS = [['icecream', 33, 40], ['bench', 31, 37], ['tree', 26, 36]];

export async function parkSaves(dir, exportSave, today) {
  const from = (file) => import(pathToFileURL(join(dir, file)).href);
  const { createPark, newState, packPark } = await from('src/core/park/index.js');
  const { sanitize } = await from('src/platform/save-shape.js');
  const state = newState('home');
  Object.assign(state, { day: 3, cart: RIDES.length, known: RIDES.map(([kind]) => kind) });
  const park = createPark(state);
  for (const [kind, x, y] of RIDES) park.ask({ do: 'ride', kind, x, y }, 0);
  for (const [kind, x, y] of THINGS) park.ask({ do: 'thing', kind, x, y }, 0);
  const lived = { soundChosen: true, muted: true, islands: [{ park: packPark(park.state) }] };
  return {
    empty: exportSave(sanitize({ soundChosen: true, muted: true })),
    park: exportSave(sanitize(lived)),
    spent: exportSave(sanitize({ ...lived, parental: { limitMin: 15, breakEvery: 0 }, playToday: { day: today, seconds: 3000, bonus: 0, days: 1, sinceBreak: 1 } })),
  };
}
