/**
 * The sound board of a game: a page for adults, during development only, on which every theme,
 * instrument, effect, moment and line of Pip is a button. The game's `tools/sounds.html` gives
 * what is its own and calls `soundBoard`.
 */
import { createReader } from '../../src/audio/read-aloud.js';
import { renderNote } from '../../src/audio/music/instruments.js';
import { INSTRUMENT_OF } from '../../src/audio/music/bank.js';
import { playVoice } from '../../src/audio/music/voices.js';
import { midiToFrequency } from '../../src/audio/music/theory.js';
import { buildGraph, busGains } from '../../src/audio/mixer.js';

const NOTES = {
  kalimba: [57, 72, 88], marimba: [57, 72, 88], celesta: [60, 76, 90], felt: [48, 64, 79], pizz: [55, 70, 86],
  bass: [36, 45, 55], flute: [60, 72, 84], clarinet: [55, 64, 76], organ: [60, 72, 84], pad: [48, 58, 70], brush: [60], wood: [60],
};

const style = (ink, paper, control) => `
  body { margin: 0; padding: 16px; max-width: 640px; font: 16px/1.4 system-ui, sans-serif; background: ${paper}; color: ${ink}; }
  h2 { margin: 20px 0 8px; font-size: 18px; }
  button, input[type="text"] { min-height: 48px; margin: 0 6px 6px 0; padding: 0 16px; font: inherit; border: 2px solid ${ink}; border-radius: 12px; background: ${control}; color: inherit; }
  button[aria-pressed="true"] { background: ${ink}; color: ${paper}; }
  input[type="text"] { width: min(100%, 22em); box-sizing: border-box; }
  label { display: block; margin-bottom: 6px; }`;

/**
 * @param {object} game
 * @param {string} game.name the game's, as in the title
 * @param {{ paper: string, control: string, ink?: string }} game.colours
 * @param {object} game.audio from the game's `createAudio()`
 * @param {string[]} game.scenes the scenes with music of their own
 * @param {string[]} game.effects the names of its effects
 * @param {(name: string) => [string, object][]} [game.forms] the buttons of one effect, when its
 *   detail makes another sound of it: what the button adds to the name, and the detail
 * @param {Record<string, [number, string, object?][]>} [game.moments] effects in the order and at
 *   about the pace of the board: seconds from the start, the effect and what it is asked with
 * @param {string} game.line what Pip says
 * @param {string[]} game.locales @param {Record<string, number>} game.volumes the game's defaults
 * @param {object} [game.graph] what the game gives `buildGraph`
 */
export function soundBoard({
  name, colours: { paper, control, ink = '#fff6dc' }, audio, scenes, effects, forms = () => [['', {}]], moments = {}, line, locales, volumes,
  graph: graphOptions,
}) {
  const add = (parent, tag, props = {}) => {
    const node = document.createElement(tag);
    Object.assign(node, props);
    parent.append(node);
    return node;
  };
  document.title = `Sounds of ${name}`;
  add(document.head, 'style', { textContent: style(ink, paper, control) });
  const body = document.body;
  add(body, 'h1', { textContent: `Sounds of ${name}` });
  add(body, 'p', { textContent: 'For adults, during development only. Everything is made by code; there are no recordings.' });
  const section = (title, note = '') => {
    add(body, 'h2', { textContent: title });
    if (note) add(body, 'p', { textContent: note });
    return add(body, 'div');
  };

  let muted = true;
  audio.setMuted(true);
  const button = (parent, text, onClick) => {
    const node = add(parent, 'button', { type: 'button', textContent: text });
    node.addEventListener('click', () => {
      audio.unlock();
      onClick(node);
    });
    return node;
  };
  const sound = (on) => {
    muted = !on;
    audio.setMuted(muted);
  };
  /** Sound on for an effect, without starting music that nobody asked for. */
  const effectsOnly = () => {
    if (!muted) return;
    audio.setVolumes({ music: 0 });
    sound(true);
  };

  const sliders = {};
  const music = section('Music');
  const themeButtons = [['off', null], ...scenes.map((scene) => [scene, scene])].map(([label, scene]) => button(music, label, (node) => {
    for (const other of themeButtons) other.setAttribute('aria-pressed', String(other === node));
    if (scene !== null) audio.scene(scene);
    audio.setVolumes({ music: scene === null ? 0 : Number(sliders.music.value) });
    sound(true);
  }));

  // The instruments play through their own copy of the game's mix.
  let bench = null;
  const mix = () => {
    if (!bench) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const graph = buildGraph(ctx, graphOptions);
      const gains = busGains(volumes);
      for (const bus of ['master', 'music', 'sfx']) graph[bus].gain.value = gains[bus];
      bench = { ctx, graph };
    }
    bench.ctx.resume();
    return bench;
  };
  const note = (instrument, midi) => {
    const { ctx, graph } = mix();
    const { data, sampleRate, loop } = renderNote(instrument, midi);
    const buffer = ctx.createBuffer(1, data.length, sampleRate);
    buffer.getChannelData(0).set(data);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    if (loop) {
      source.loop = true;
      [source.loopStart, source.loopEnd] = loop;
    }
    const gain = ctx.createGain();
    gain.gain.value = 0.4;
    source.connect(gain);
    gain.connect(graph.musicIn);
    source.start();
    if (loop) source.stop(ctx.currentTime + 2);
  };
  const instruments = section('Instruments of the music', 'Each built instrument low, middle and high, at the game\'s default volume. "Before" is the live voice it takes over from, which also plays while a note is not built yet.');
  for (const [instrument, notes] of Object.entries(NOTES)) {
    const row = add(instruments, 'div', { id: `instrument-${instrument}` });
    const heights = notes.length === 1 ? [''] : [' low', ' middle', ' high'];
    notes.forEach((midi, i) => button(row, instrument + heights[i], () => note(instrument, midi)));
    const voice = Object.keys(INSTRUMENT_OF).find((key) => INSTRUMENT_OF[key] === instrument);
    if (voice) {
      button(row, `${instrument} before`, () => {
        const { ctx, graph } = mix();
        playVoice(ctx, voice, graph.musicIn, midiToFrequency(notes[Math.floor(notes.length / 2)]), ctx.currentTime, 1.2, 0.4);
      });
    }
  }

  const sounds = section('Effects');
  for (const effect of effects) {
    for (const [label, detail] of forms(effect)) {
      button(sounds, label ? `${effect} ${label}` : effect, () => {
        effectsOnly();
        audio.sfx(effect, detail);
      });
    }
  }

  const played = section('Moments of a level', 'Effects in the order and at about the pace of the board.');
  for (const [label, steps] of Object.entries(moments)) {
    button(played, label, () => {
      effectsOnly();
      for (const [after, effect, detail] of steps) setTimeout(() => audio.sfx(effect, detail), after * 1000);
    });
  }

  // The sliders start where the game's do.
  const volume = section('Volume');
  for (const [id, label] of [['master', 'Everything'], ['music', 'Music'], ['sfx', 'Effects']]) {
    const row = add(volume, 'label', { textContent: `${label} ` });
    sliders[id] = add(row, 'input', { type: 'range', id, min: '0', max: '1', step: '0.1' });
    sliders[id].value = volumes[id];
    sliders[id].addEventListener('input', (event) => audio.setVolumes({ [id]: Number(event.target.value) }));
  }

  const pip = section('Pip and read-aloud');
  const said = add(pip, 'input', { type: 'text', id: 'line', value: line });
  const buttons = add(pip, 'div');
  const language = add(add(pip, 'label', { textContent: 'Language of the device voice ' }), 'select', { id: 'locale' });
  const reader = createReader({ getLocale: () => language.value, isEnabled: () => true });
  for (const mood of ['talk', 'cheer', 'point', 'oops', 'tired']) {
    button(buttons, `Pip: ${mood}`, () => {
      effectsOnly();
      audio.pipSay(said.value, mood);
    });
  }
  button(buttons, 'read aloud', () => reader.speak(said.value));
  for (const id of locales) language.append(new Option(id, id, id === 'nl', id === 'nl'));
}
