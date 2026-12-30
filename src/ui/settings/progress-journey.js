/**
 * @file What a game of levels says on "How it is going": how far on the journey, what was clever, and a
 * question to ask the child. The game gives only what is its own.
 */

import { registerMessages, t } from '../../i18n/index.js';
import messages from './progress-messages.js';

registerMessages('parents', messages);

/**
 * @typedef {{ name: string, done: number, of: number, here?: boolean }} Place
 *   `here` is where the child is now; a place with nothing done shows only then.
 */

/**
 * @param {object} game every text in the language of now
 * @param {Place[]} game.places in the order of the journey
 * @param {string[]} game.clever what was said at the clever moments
 * @param {string} game.about one line on what a child has to think about in this game
 * @param {string} game.ask a question for the child
 * @returns {import('./corner-progress.js').Progress}
 */
export function journeyProgress({ places, clever, about, ask }) {
  const done = places.reduce((sum, place) => sum + place.done, 0);
  const all = places.reduce((sum, place) => sum + place.of, 0);
  return {
    tiles: [
      {
        id: 'road',
        drawing: 'check',
        figure: String(done),
        text: t('parents.ofLevels', { of: all }),
        title: t('parents.levels'),
        road: places.map((place) => (place.done >= place.of ? 'done' : place.done ? 'busy' : 'open')),
        details: [{
          rows: places.filter((place) => place.done || place.here).map((place) => ({
            text: place.name, end: `${place.done} / ${place.of}`, tick: place.done >= place.of,
            ...(place.here && { mark: t('parents.now') }),
          })),
          help: about,
        }],
      },
      ...(clever.length ? [{
        id: 'clever',
        drawing: 'spark',
        figure: String(clever.length),
        text: t('parents.clever', { count: clever.length }),
        title: t('parents.cleverTitle'),
        details: [{ chips: clever, help: t('parents.cleverHelp') }],
      }] : []),
    ],
    ask: { text: ask, more: t('parents.together') },
  };
}
