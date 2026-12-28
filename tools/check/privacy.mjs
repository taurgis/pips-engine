/**
 * The privacy page of a game, `privacy.html`: a page without the game around it,
 * so that a parent can read it without a sum. It is put together from the files
 * in the game's tools/privacy/ (`page.html`, `west.html`, `middle.html`,
 * `asia.html`) and says only what this build does: a build without a Sentry
 * address has nothing about crash reports. The texts, and who is responsible,
 * stay in the game.
 *
 * Between `<!--x-->` and `<!--/x-->`: `crash` and `nocrash` for a build with and
 * without crash reports, `us` and `eu` for where Sentry keeps them.
 *
 * A game's tools/privacy/plugin.mjs hands in its folder as a URL.
 */
import { readFileSync } from 'node:fs';

const SECTIONS = ['west.html', 'middle.html', 'asia.html'];
const FILE = 'privacy.html';

/**
 * Where Sentry keeps the reports of this address. A page that names the wrong
 * country is worse than a failed build, so an unknown address stops it.
 *
 * @param {string} dsn
 * @returns {'us'|'eu'}
 */
function region(dsn) {
  const host = new URL(dsn).hostname;
  if (host.endsWith('.de.sentry.io')) return 'eu';
  if (host.endsWith('.us.sentry.io') || /^o\d+\.ingest\.sentry\.io$/.test(host)) return 'us';
  throw new Error(`The privacy page cannot say where ${host} keeps crash reports: see pips-engine, tools/check/privacy.mjs`);
}

/**
 * @param {URL} dir the game's tools/privacy/, ending in a slash
 * @param {string} [dsn] the Sentry address of the build, empty without one
 */
export function privacyPageIn(dir, dsn = '') {
  const read = (name) => readFileSync(new URL(name, dir), 'utf8');
  const kept = dsn ? ['crash', region(dsn)] : ['nocrash'];
  let page = read('page.html').replace('<!--sections-->\n', () => SECTIONS.map(read).join(''));
  // In this order: a kept `crash` block holds the `us` and `eu` marks.
  for (const mark of ['crash', 'nocrash', 'us', 'eu']) {
    page = page.replace(new RegExp(`<!--${mark}-->([\\s\\S]*?)<!--/${mark}-->`, 'g'), kept.includes(mark) ? '$1' : '');
  }
  // The lines that a mark leaves empty.
  return page.replace(/\n[ \t]*(?=\n)/g, '');
}

/** The Vite plugin: writes the page into the build, and serves it while developing. */
export function privacyPlugin(dir) {
  let dsn = '';
  return {
    name: 'pip-privacy-page',
    configResolved(config) {
      dsn = config.env.VITE_SENTRY_DSN || '';
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!new URL(request.url, 'http://localhost').pathname.endsWith(`/${FILE}`)) return next();
        response.setHeader('content-type', 'text/html; charset=utf-8');
        response.end(privacyPageIn(dir, dsn));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: FILE, source: privacyPageIn(dir, dsn) });
    },
  };
}
