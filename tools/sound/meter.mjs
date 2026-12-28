/**
 * A game's own mix, rendered in Chromium with an `OfflineAudioContext` at its default volumes: the
 * engine's graph, music, effects and Pip's voice, with the game's themes and effects. `playwright`
 * is the game's own.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, sep } from 'node:path';
import { chromium } from 'playwright';
import { RATE } from './loudness.mjs';

/** The page finds `pips-engine/` there, as the build does. */
const PAGE = '<!doctype html><title>meter</title><script type="importmap">{"imports":{"pips-engine/":"/pips-engine/"}}</script>';

/** Where the page finds what plays. A game with a player of its own for one of them says where. */
const MODULES = {
  mixer: 'pips-engine/audio/mixer.js',
  player: 'pips-engine/audio/effects.js',
  engine: 'pips-engine/audio/music/engine.js',
  sequencer: 'pips-engine/audio/music/sequencer.js',
  theory: 'pips-engine/audio/music/theory.js',
  voice: 'pips-engine/audio/pip-voice.js',
  effects: '/src/audio/effects.js',
  themes: '/src/audio/music/themes.js',
  settings: '/src/shared/settings.js',
};

/** Serves the sources of the game and of the engine, so that the page can import them. */
async function serve(root) {
  const engine = join(root, 'node_modules', 'pips-engine', 'src');
  const server = createServer(async (request, response) => {
    const url = request.url.split('?')[0];
    const path = url.startsWith('/pips-engine/') ? normalize(join(engine, url.slice('/pips-engine/'.length))) : normalize(join(root, url));
    if (url === '/') {
      response.setHeader('content-type', 'text/html');
      return response.end(PAGE);
    }
    try {
      if (![join(root, 'src'), join(root, 'tools'), engine].some((folder) => path.startsWith(folder + sep))) throw new Error('outside the sources');
      const body = await readFile(path);
      response.setHeader('content-type', 'text/javascript');
      return response.end(body);
    } catch {
      response.statusCode = 404;
      return response.end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', () => done(undefined)));
  return server;
}

/** Runs in the page: one take on the real graph, as base64 of interleaved floats. */
async function renderTake({ rate, seconds, theme, seed, music, effect, detail, pip, modules, extra, ...rest }) {
  const found = Object.fromEntries(await Promise.all(Object.entries(modules).map(async ([name, path]) => [name, await import(path)])));
  const { mixer, player, engine, sequencer, theory, voice, effects, themes, settings } = found;
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
  const graph = mixer.buildGraph(ctx);
  const gains = mixer.busGains(settings.DEFAULT_VOLUMES);
  const current = themes.THEMES[theme];
  graph.master.gain.value = gains.master;
  graph.music.gain.value = gains.music;
  graph.sfx.gain.value = gains.sfx;
  graph.musicFilter.frequency.value = mixer.MUSIC_CUTOFF_HZ;
  if (music) {
    const band = new engine.MusicEngine(ctx, graph, { themes: themes.THEMES, seed });
    band.setTheme(theme);
    band.prepare(theme); // the built instruments, as after the first seconds of play
    const clock = sequencer.createSequencer(0);
    for (let now = 0; now < seconds; now += 0.05) {
      sequencer.advanceSequencer(clock, now, {
        onStep: (step, time) => { if (time < seconds) band.onStep(step, time); },
        stepSeconds: () => band.stepSeconds(),
      });
    }
  }
  if (effect) {
    const rng = theory.mulberry32(theory.hashSeed(seed, 'sfx'));
    player.playEffect(ctx, graph.sfx, effects.effectPlan(effect, current, rng, detail), 0.1);
  }
  if (pip) voice.playPipPlan(ctx, graph.sfx, voice.planPipLine(pip.text, pip.mood), 0.1);
  // What only this game plays.
  if (extra) await (await import(extra)).default({ ctx, graph, theme: current, seed, seconds, modules: found, ...rest });
  const buffer = await ctx.startRendering();
  const samples = new Float32Array(buffer.length * 2);
  for (let channel = 0; channel < 2; channel++) {
    buffer.getChannelData(channel).forEach((value, i) => { samples[i * 2 + channel] = value; });
  }
  const bytes = new Uint8Array(samples.buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binary);
}

/**
 * Open a meter on the game in `root`.
 *
 * @param {object} options
 * @param {string} options.root the folder of the game
 * @param {string} [options.first] the theme that is played when a take does not say
 * @param {Partial<typeof MODULES>} [options.modules] where the game has a player of its own
 * @param {string} [options.extra] a module of the game, as the page finds it (`/tools/...`), whose
 *   default export plays what only this game has, when a take asks for it
 */
export async function openMeter({ root, first = 'menu', modules = {}, extra = '' }) {
  const server = await serve(root);
  const browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  return {
    /** @returns {Promise<Float64Array[]>} the two channels of one take */
    async take(options) {
      const base64 = await page.evaluate(renderTake, { rate: RATE, theme: first, seed: 1, modules: { ...MODULES, ...modules }, extra, ...options });
      const bytes = Buffer.from(base64, 'base64');
      const samples = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4);
      return [0, 1].map((channel) => Float64Array.from({ length: samples.length / 2 }, (_, i) => samples[i * 2 + channel]));
    },
    async close() {
      await browser.close();
      server.close();
    },
  };
}
