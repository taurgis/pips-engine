/**
 * The script of a game that a browser runs before the game itself, `unsupported.js`: it says that
 * a browser is too old, or that the game's files did not arrive. It is the same in every game but
 * for the name and a word or two, so it lives here. It stays plain old JavaScript that an old
 * browser can read, without imports. The plugin puts it in the build and serves it in `npm run dev`;
 * a game has no public/unsupported.js of its own.
 */
import { readFileSync } from 'node:fs';
import { APP_WORDS } from './app-words.js';

const TEMPLATE = new URL('./unsupported.template.js', import.meta.url);
const FILE = 'unsupported.js';

/** Puts `value` in place of the string of `key` in the block of language `lang`. */
function word(script, lang, key, value) {
  const block = new RegExp(`(\\n    ${lang}: \\{[\\s\\S]*?\\n      ${key}: )('(?:[^'\\\\\\n]|\\\\.)*'[^\\n]*?)(,?\\n)`);
  if (!block.test(script)) throw new Error(`unsupported.js has no word ${key} in ${lang}`);
  return script.replace(block, (_, before, _old, after) => `${before}'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'${after}`);
}

/**
 * The script as the game ships it.
 *
 * @param {string} name the game's name without "Pip's", such as `Penguins`
 * @param {object} [options]
 * @param {Record<string, Record<string, string>>} [options.words] what the game says differently, by language and key
 * @param {string} [options.warns] who a warning in the console says it is
 * @param {boolean} [options.app] an app for Android: the web view is to be updated
 */
export function unsupportedScript(name, { words = {}, warns = `Pip’s ${name}`, app = false } = {}) {
  let script = readFileSync(TEMPLATE, 'utf8').replaceAll('__WARNS__', () => warns);
  if (app) {
    for (const [lang, said] of Object.entries(APP_WORDS)) {
      for (const [key, value] of Object.entries(said)) script = word(script, lang, key, value);
    }
  }
  for (const [lang, said] of Object.entries(words)) {
    for (const [key, value] of Object.entries(said)) script = word(script, lang, key, value);
  }
  return script.replaceAll('__NAME__', () => name);
}

/** The Vite plugin: writes the script into the build, and serves it while developing. */
export function unsupportedPlugin(name, options) {
  return {
    name: 'pip-unsupported',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!new URL(request.url, 'http://localhost').pathname.endsWith(`/${FILE}`)) return next();
        response.setHeader('content-type', 'text/javascript; charset=utf-8');
        response.end(unsupportedScript(name, options));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: FILE, source: unsupportedScript(name, options) });
    },
  };
}
