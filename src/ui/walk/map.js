/**
 * The map: one winding way through the places of the journey, the first at the
 * bottom, with a stop for every part that can be played and Pip beside the one
 * where the child is. A tap on a stop shows the levels of that part. Nothing shows
 * what is missing: no lock, no empty place and no count.
 *
 * What a stop, a solved level and the way look like is the game's. It imports
 * `walk.css`, `map.css`, its own places and then its own style sheet.
 */

import { el } from '../base/dom.js';
import { createPages } from './pages.js';
import { stretches } from './progress.js';
import { MIDDLE, acrossRow, bend, road } from './road.js';

/** @typedef {import('./progress.js').Part} Part */

/** "11–20", the same in every language and direction. */
const range = ({ from, to }) => `${from}–${to}`;

/**
 * @template {Part} P
 * @param {Object} deps
 * @param {P[]} deps.parts the live parts, in playing order
 * @param {number | null} deps.here the part where the child is, null when all is solved
 * @param {number | null} [deps.fresh] the part that was finished just now
 * @param {HTMLElement} deps.back the button to the screen before
 * @param {Element[]} [deps.extras] what more stands in the head
 * @param {{ title: string, place: (place: P['place']) => string, levels: (range: { from: number, to: number }) => string,
 *           level: (id: number) => string, done: (id: number) => string }} deps.words
 * @param {string[]} deps.layers the strokes of the way (`road.js`)
 * @param {(part: P) => Element} deps.stop the drawing of a stop
 * @param {() => Element} deps.sign the drawing on a solved level
 * @param {(id: number) => void} deps.onPlay
 * @param {(kind: string, onBack: () => void) => () => void} deps.onLayer
 * @param {() => void} [deps.onStop] a stop was tapped: its sound
 * @param {ScrollLogicalPosition} [deps.bringIn] where the level that waits comes when a part opens on a low screen
 * @param {boolean} [deps.rangeInHead] the numbers of an opened part stand beside its name too, for a low screen
 */
export function createMap({
  parts, here, fresh = null, back, extras = [], words, layers, stop, sign, onPlay, onLayer, onStop, bringIn, rangeInHead = false,
}) {
  const title = el('h1');
  const node = el('main', { class: 'home home--map' }, [el('header', { class: 'home-head' }, [back, title, ...extras])]);
  /** @type {Map<number, HTMLElement>} */
  const stops = new Map();
  /** The first level of the opened part that waits. @type {HTMLElement | null} */
  let waiting = null;

  /** What scrolls, with the stretches in it from the bottom up. */
  const field = (sections) => el('div', { class: 'home-field walk-field' }, [el('div', { class: 'home-way walk-way' }, sections)]);

  function stopOf(part) {
    const classes = ['btn home-stop', part.finished && 'is-done', part.part === here && 'is-here', part.part === fresh && 'is-new'];
    const button = el('button', {
      class: classes.filter(Boolean).join(' '), 'data-key': `part-${part.part}`,
      // It begins with the numbers one sees, so that somebody who speaks to the device can name it.
      'aria-label': `${range(part)}, ${words.place(part.place)}, ${words.levels({ from: part.from, to: part.to })}`,
      onClick: () => {
        onStop?.();
        pages.show(part);
      },
    }, [stop(part), el('span', { class: 'home-range', dir: 'ltr', text: range(part) })]);
    stops.set(part.part, button);
    return button;
  }

  function row(part, i) {
    const across = acrossRow(i);
    // The way is lit from a finished stop on to the next one, so it changes under
    // a stop. Past the last part there is nothing: it ends there.
    const line = el('div', { class: `home-row walk-over${part.finished ? ' is-done' : ''}` },
      [road(across, { to: MIDDLE, lit: (parts[i - 1] ?? part).finished, layers })]);
    if (i < parts.length - 1) line.append(road(across, { from: MIDDLE, lit: part.finished, layers }));
    if (!part.reached) return line;
    const at = bend(i);
    const spot = el('div', { class: 'home-spot' }, [stopOf(part)]);
    spot.style.left = `${at}%`;
    line.append(spot);
    if (part.part === here) {
      // On the side with the most room.
      const pip = el('span', { class: `home-pip home-pip--${at > 51 ? 'left' : 'right'} walk-pip`, 'aria-hidden': 'true' });
      pip.style.left = `${at}%`;
      line.append(pip);
    }
    return line;
  }

  function overview() {
    title.textContent = words.title;
    stops.clear();
    let index = 0;
    return field(stretches(parts).map((stretch, k) => {
      const rows = stretch.parts.map((part) => row(part, index++));
      // The way comes in from below, so that the child sees something of the first place.
      if (k === 0) {
        const lit = parts[0].finished;
        rows.unshift(el('div', { class: `home-row walk-over${lit ? ' is-done' : ''}` }, [road(acrossRow(-1), { lit, layers })]));
      }
      return el('section', { class: `home-stretch walk-place walk-at--${stretch.place}`, 'aria-label': words.place(stretch.place) }, rows);
    }));
  }

  function levelButton({ id, state }) {
    const done = state === 'done';
    const button = el('button', {
      class: `btn home-level is-${state}`, 'data-key': `level-${id}`,
      'aria-label': done ? words.done(id) : words.level(id),
      onClick: () => onPlay(id),
    }, [...(done ? [sign()] : []), el('span', { text: String(id) })]);
    if (state === 'open') waiting ??= button;
    return button;
  }

  function inside(part) {
    title.textContent = words.place(part.place);
    if (rangeInHead) title.append(el('span', { class: 'home-head-range', dir: 'ltr', text: range(part) }));
    waiting = null;
    return field([el('div', { class: `home-stretch home-inside walk-place walk-at--${part.place}` }, [
      el('p', { class: 'home-range walk-over', dir: 'ltr', text: range(part) }),
      // Only what can be played: the others come as the child gets there.
      el('div', { class: 'home-levels walk-over' }, part.slots.filter((slot) => slot.state !== 'ahead').map(levelButton)),
    ])]);
  }

  const pages = createPages({
    node, back, layer: 'part', onLayer, overview, inside,
    arrived: () => bringIn && waiting?.scrollIntoView?.({ block: bringIn }),
    look(part) {
      const button = stops.get(part?.part ?? here) ?? [...stops.values()].at(-1);
      button?.scrollIntoView?.({ block: 'center' });
      return button;
    },
  });
  return { node, draw: pages.draw, back: pages.back, close: pages.close };
}
