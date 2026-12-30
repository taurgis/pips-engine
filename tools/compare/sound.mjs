/**
 * The sound of two checkouts of a game, sample by sample: moving code into the
 * engine changes nothing a child hears (docs/plan.md). Each checkout's own
 * `createAudio()` is played through the script of sound-probe.js. Both need their
 * node_modules. The old one is rendered twice, to know that the meter itself is
 * steady.
 *
 * Chromium now and then renders a second of the same code another way (seen in a
 * long script: one of a few hundred, far under what is heard). Then both are
 * rendered more often, and a second of the new one is the same when one of its
 * renders gives it as one of the old renders does.
 *
 * A game with more to hear than the script knows says it in its own
 * `tools/compare-sound.js`, which exports `more({ audio, then, speechBus })`. The
 * one of the new checkout, or else of the old one, is played to both.
 *
 * Run: npm run compare:sound -- <old checkout> <new checkout>
 */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { resultOf } from './page.mjs';

function heardIn(browser, dir, also) {
  // The speech bus is one of its kind: the page has to use the one the game's sound listens to.
  const bus = existsSync(join(dir, 'src/audio/speech-bus.js')) ? '/src/audio/speech-bus.js' : 'pips-engine/audio/speech-bus.js';
  const entry = "import { createAudio } from '/src/audio/index.js';\nimport { SOUND_NAMES } from '/src/audio/effects.js';\n"
    + `import { THEMES, themeForScene } from '/src/audio/music/themes.js';\nimport { speechBus } from '${bus}';\n`
    + (also ? "import { more } from '/engine-also.js';\n" : 'const more = null;\n')
    + "import { listen } from '/engine-sound-probe.js';\nlisten({ createAudio, SOUND_NAMES, THEMES, themeForScene, speechBus, more });\n";
  return resultOf(browser, dir, { entry, copy: 'sound-probe.js', result: 'heard', also });
}

/**
 * Two renders of the same code differ by some millionths (the room is computed on
 * a thread of its own). This is far above that and far under anything to hear: -94 dB.
 */
const SAME = 2e-5;

const samplesOf = (take) => new Float32Array(Uint8Array.from(Buffer.from(take.samples, 'base64')).buffer);

/** The largest difference between two takes of one second, and Infinity when one is missing. */
function apart(a, b) {
  if (!a || !b) return Infinity;
  const [x, y] = [samplesOf(a), samplesOf(b)];
  return x.length === y.length ? x.reduce((most, value, i) => Math.max(most, Math.abs(value - y[i])), 0) : Infinity;
}

/** The most times that each side is rendered, when a second comes out in more than one way. */
const MOST_RENDERS = 5;

/**
 * Per second, the smallest difference between any new take and any old one, and
 * the largest among the old ones.
 */
function measured(olds, news) {
  const count = Math.max(...[...olds, ...news].map((render) => render.takes.length));
  return Array.from({ length: count }, (_, second) => {
    const before = olds.map((render) => render.takes[second]);
    const after = news.map((render) => render.takes[second]);
    return {
      off: Math.min(...after.flatMap((take) => before.map((old) => apart(old, take)))),
      noise: Math.max(...before.map((take) => apart(before[0], take))),
    };
  });
}

export async function compareSound(oldDir, newDir) {
  const also = [newDir, oldDir].map((dir) => resolve(dir, 'tools/compare-sound.js')).find((file) => existsSync(file)) ?? null;
  const browser = await chromium.launch();
  const render = (dir) => heardIn(browser, resolve(dir), also);
  try {
    const olds = [await render(oldDir), await render(oldDir)];
    const news = [await render(newDir)];
    const loud = olds[0].takes.filter((take) => take.rms > 0.001).length;
    if (loud < olds[0].takes.length / 2) throw new Error(`only ${loud} of ${olds[0].takes.length} seconds sound: nothing to compare`);
    let seconds = measured(olds, news);
    while (seconds.some(({ off }) => off > SAME) && news.length < MOST_RENDERS) {
      olds.push(await render(oldDir));
      news.push(await render(newDir));
      seconds = measured(olds, news);
    }
    return {
      differ: seconds.flatMap(({ off }, second) => (off > SAME ? [second] : [])),
      most: Math.max(...seconds.map(({ off }) => off)),
      noise: Math.max(...seconds.map(({ noise }) => noise)),
      unsteady: seconds.flatMap(({ noise }, second) => (noise > SAME ? [second] : [])),
      renders: news.length,
      seconds: olds[0].takes.length,
      loud,
      events: olds[0].events,
    };
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [oldDir, newDir] = process.argv.slice(2);
  if (!newDir) {
    console.error('usage: npm run compare:sound -- <old checkout> <new checkout>');
    process.exit(2);
  }
  const { differ, most, noise, unsteady, renders, seconds, loud, events } = await compareSound(oldDir, newDir);
  console.log(`${seconds} seconds rendered, ${loud} with sound, ${events} things done in them`);
  console.log(`largest difference: ${most.toExponential(1)} (among renders of the old one: ${noise.toExponential(1)})`);
  if (unsteady.length) console.log(`the old one itself came out in more than one way in seconds: ${unsteady.join(', ')}`);
  if (renders > 1) console.log(`the new one was rendered ${renders} times`);
  console.log(differ.length ? `DIFFERENT in seconds: ${differ.join(', ')}` : 'SAME');
  process.exit(differ.length ? 1 : 0);
}
