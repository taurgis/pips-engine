/** A game's screens in a few lines, on the engine's start screen, stage and parts. */
import { setLocale } from '../../../src/i18n/index.js';
import { el } from '../../../src/ui/base/dom.js';
import { createHome } from '../../../src/ui/home/index.js';
import { languageButton, placeButton, playButton, playLine, settingsButton, soundButton, titleOf, topRow } from '../../../src/ui/home/parts.js';
import { homeHarness } from '../../../testing/home.js';

setLocale('en');

function start({ callbacks, go, stage, from, hasMore }) {
  const play = playButton({ words: playLine(el('span', { text: 'here' })), onClick: () => callbacks.onPlay(1) });
  const places = { map: placeButton('map', el('span'), 'Map', () => go('map')) };
  if (hasMore) places.shed = placeButton('shed', el('span'), 'Shed', () => go('shed'));
  const area = el('div', { class: 'home-stage' });
  const node = el('main', { class: 'home home--start' }, [
    topRow(languageButton(callbacks.onLanguage), soundButton(callbacks).node, settingsButton(callbacks.onSettings)),
    titleOf({ mark: el('span'), words: 'Pip’s Kites' }),
    area,
    play,
    ...Object.values(places),
  ]);
  return {
    node,
    draw() {
      stage.mount(area, (view) => view.showPip('meadow', []), { quality: 'saver', room: area });
      return places[from] ?? play;
    },
  };
}

const page = (name) => ({ back }) => {
  const node = el('main', { class: `home home--${name}` }, [back]);
  return { node, draw: () => back };
};

/** @param {{ backSound?: boolean, shed?: boolean }} [look] */
export const harness = ({ backSound, shed = true } = {}) => homeHarness({
  createHome: (root, callbacks) => createHome(root, callbacks, {
    start, map: page('map'), more: { name: 'shed', create: shed ? page('shed') : null }, backSound,
  }),
  placeOf: () => 'meadow',
  stage: (log) => ({
    leave: () => log.push(['leave']),
    rest: () => log.push(['rest']),
    release: () => log.push(['release']),
  }),
});
