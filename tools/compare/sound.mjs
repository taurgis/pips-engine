/**
 * The sound of two checkouts of a game, sample by sample: moving code into the
 * engine changes nothing a child hears (docs/plan.md). Each checkout's own
 * `createAudio()` is played through the script of sound-probe.js. Both need their
 * node_modules. The old one is rendered twice, to know that the meter itself is
 * steady.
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

/** The seconds in which two renders differ, and by how much at most anywhere. */
function differences(a, b) {
  const most = Array.from({ length: Math.max(a.takes.length, b.takes.length) }, (_, second) => apart(a.takes[second], b.takes[second]));
  return { seconds: most.flatMap((value, second) => (value > SAME ? [second] : [])), most: Math.max(...most) };
}

export async function compareSound(oldDir, newDir) {
  const also = [newDir, oldDir].map((dir) => resolve(dir, 'tools/compare-sound.js')).find((file) => existsSync(file)) ?? null;
  const browser = await chromium.launch();
  try {
    const before = await heardIn(browser, resolve(oldDir), also);
    const again = await heardIn(browser, resolve(oldDir), also);
    const noise = differences(before, again);
    if (noise.seconds.length) throw new Error(`the meter is not steady: two renders of the old one differ by ${noise.most}`);
    const after = await heardIn(browser, resolve(newDir), also);
    const loud = before.takes.filter((take) => take.rms > 0.001).length;
    if (loud < before.takes.length / 2) throw new Error(`only ${loud} of ${before.takes.length} seconds sound: nothing to compare`);
    const { seconds: differ, most } = differences(before, after);
    return { differ, most, noise: noise.most, seconds: before.takes.length, loud, events: before.events };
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
  const { differ, most, noise, seconds, loud, events } = await compareSound(oldDir, newDir);
  console.log(`${seconds} seconds rendered, ${loud} with sound, ${events} things done in them`);
  console.log(`largest difference: ${most.toExponential(1)} (two renders of the old one: ${noise.toExponential(1)})`);
  console.log(differ.length ? `DIFFERENT in seconds: ${differ.join(', ')}` : 'SAME');
  process.exit(differ.length ? 1 : 0);
}
