/**
 * Calls every function of the kit that makes tests and counts what it makes, without running any of
 * them: `node --test` does not look in node_modules, so a function that made nothing would go unseen
 * in a game. Writes one JSON object: each function's name and its count.
 */
import { readdirSync } from 'node:fs';
import { register } from 'node:module';

register(new URL('./count-hooks.mjs', import.meta.url));

const root = new URL('../../', import.meta.url);
const kit = new URL('testing/', root);
const files = readdirSync(kit, { recursive: true }).filter((file) => /\.m?js$/.test(file) && !/(register|vite-stubs)\.mjs$/.test(file));
const found = {};
for (const file of files) {
  for (const [name, value] of Object.entries(await import(new URL(file, kit).href))) {
    if (/(Rules|Tests)$/.test(name) && typeof value === 'function') found[name] = value;
  }
}

const { THEMES, SOUNDS, VOLUMES, themeForScene } = await import('../audio/fixture.js');
const { createSound } = await import('../../src/audio/sound.js');
const { repository } = await import('../../testing/files.mjs');
const repo = repository(root);
const createAudio = (env) => createSound({ themes: THEMES, themeForScene, sounds: SOUNDS, volumes: VOLUMES, env });
const lines = { short: 'a', long: 'b', read: 'c' };

/** The least that each function asks for. */
const ASKED = {
  songRules: [{ themes: THEMES }],
  instrumentRules: [{ themes: THEMES }],
  turnRules: [{ createAudio, lines, quiet: ['tap'] }],
  expressRules: [{ themes: THEMES }],
  stayingAliveRules: [{ createAudio, sounds: ['tap'], line: 'a' }],
  importRules: [{ repo, table: { rules: {}, packages: {} } }],
  moduleRules: [{ repo, modules: { 'a.js': ['a'] } }],
  fileSizeRules: [{ repo }],
  oldNameRules: [{ repo, old: () => false, credit: /a/ }],
  buttonSizeRules: [{ repo }],
  translationRules: [{ repo }],
  unsupportedRules: [{ script: () => '' }],
  privacyRules: [{ repo, privacyPage: () => '', folder: 'a' }],
  updateTests: [{ folder: 'a' }],
  turnTests: [{}],
  refusedTests: [],
  workerTests: [],
  programsTests: [{}, { levels: [], ids: [1] }],
  privacyTests: [{}, { name: 'a' }],
};

const counts = {};
for (const [name, make] of Object.entries(found)) {
  globalThis.__made = 0;
  if (ASKED[name]) make(...ASKED[name]);
  counts[name] = globalThis.__made;
}
process.stdout.write(JSON.stringify(counts));
