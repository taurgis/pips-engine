/**
 * What the pages of a game must hold: no page lets a browser translate it, the game takes the
 * device's first language it speaks, the privacy page says its languages, and the script for old
 * browsers says so in every language. Each function makes the tests from a few lines a game says.
 *
 * What index.html must hold besides is checked by tools/check/compat.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LOCALE_IDS, LOCALES } from '../src/i18n/locale-list.js';

/**
 * @param {object} game
 * @param {{ root: string }} game.repo
 * @param {(options: object) => string} game.detectLocale
 * @param {Function} game.applyPreferences the game's app/preferences.js
 * @param {() => unknown} game.installBrowser of testing/fake-browser.js
 * @param {object} game.audio what `applyPreferences` asks of the sound, as a stub
 * @param {[string, string][]} [game.pages] more pages with the language each one says, beside index.html
 * @param {string|null} [game.privacy] the built privacy page; null for a game without one
 */
export function translationRules({ repo, detectLocale, applyPreferences, installBrowser, audio, pages = [], privacy = null }) {
  const read = (file) => readFileSync(join(repo.root, file), 'utf8');
  const unlike = (page, lang) => {
    assert.match(page, new RegExp(`<html lang="${lang}" translate="no">`));
    assert.match(page, /<meta name="google" content="notranslate"/);
  };

  test('every page asks the browser not to translate it', () => {
    unlike(read('index.html'), 'en');
    if (privacy !== null) unlike(privacy, 'en');
    for (const [file, lang] of pages) unlike(read(file), lang);
  });

  test('the game takes the first language of the device that it speaks', () => {
    assert.equal(detectLocale({ languages: ['nl-BE'] }), 'nl');
    assert.equal(detectLocale({ languages: ['en-US', 'nl'] }), 'en');
    assert.equal(detectLocale({ languages: ['en-US', 'en'] }), 'en');
    assert.equal(detectLocale({ languages: ['sv-SE', 'nl-BE'] }), 'nl');
  });

  test('the page says which language is on the screen, and a saved choice beats the device', () => {
    installBrowser();
    Object.defineProperty(globalThis, 'navigator', { value: { languages: ['nl-BE', 'en'] }, configurable: true });
    const parts = { audio, board: null };
    const save = { localeChosen: false, locale: 'en' };
    applyPreferences(save, null, parts);
    assert.equal(document.documentElement.lang, 'nl');
    applyPreferences({ ...save, localeChosen: true, locale: 'ar' }, save, parts);
    assert.equal(document.documentElement.lang, 'ar');
    assert.equal(document.documentElement.dir, 'rtl');
  });

  if (privacy === null) return;

  /** Run the privacy page's own script on a device with these languages. */
  function privacyShown(languages, hash = '') {
    const script = privacy.match(/<script>([\s\S]*?)<\/script>/)[1];
    const links = LOCALE_IDS.map((id) => ({ getAttribute: () => id }));
    const sections = LOCALE_IDS.map((id) => ({ id: `t-${id}`, getAttribute: () => 'Privacy' }));
    let asksNot = true;
    const root = { translate: 'no', setAttribute(name, value) { this[name] = value; } };
    const document = {
      documentElement: root,
      getElementsByTagName: (name) => [{ getElementsByTagName: () => (name === 'main' ? sections : links) }],
      getElementById: () => (asksNot ? { parentNode: { removeChild: () => { asksNot = false; } } } : null),
    };
    new Function('window', 'document', 'navigator', 'location', script)(
      { addEventListener() {} }, document, { languages, language: languages[0] }, { hash },
    );
    return { lang: root.lang, translate: root.translate, asksNot };
  }

  test('the privacy page takes the language asked for, else the first of the device it speaks', () => {
    assert.equal(privacyShown(['nl-BE', 'en']).lang, 'nl');
    assert.equal(privacyShown(['en-US', 'nl']).lang, 'en');
    assert.equal(privacyShown(['sv-SE', 'nl-BE']).lang, 'nl');
    assert.equal(privacyShown(['en-US'], '#fr').lang, 'fr');
  });

  test('the privacy page may be translated only for somebody who reads none of its languages', () => {
    assert.deepEqual(privacyShown(['nl']), { lang: 'nl', translate: 'no', asksNot: true });
    assert.deepEqual(privacyShown(['sv-SE']), { lang: 'en', translate: 'yes', asksNot: false });
  });
}

const BUNDLE = { tagName: 'SCRIPT', type: 'module' };

/**
 * The script for old browsers speaks every language of the game.
 *
 * @param {object} game
 * @param {() => string} game.script the script as the game ships it (tools/page/plugin.mjs)
 */
export function unsupportedRules({ script }) {
  /** Run the script on a browser that has nothing, and read what it puts on the page. */
  function shownFor(language) {
    const nodes = { h1: {}, p: {} };
    const attributes = {};
    const unsupported = {
      getElementsByTagName: (name) => [nodes[name]],
      setAttribute: (name, value) => { attributes[name] = value; },
      appendChild() {},
    };
    const document = {
      createElement: () => ({}),
      getElementById: (id) => (id === 'unsupported' ? unsupported : null),
    };
    new Function('window', 'document', 'navigator', script())({ console }, document, { languages: [language].flat() });
    return { title: nodes.h1.textContent, text: nodes.p.textContent, ...attributes };
  }

  /** Run the script on a browser that can do everything, and give it a way to lose a file. */
  function working(language) {
    const nodes = { h1: {}, p: {} };
    const attributes = {};
    const added = [];
    const unsupported = {
      getElementsByTagName: (name) => [nodes[name]],
      setAttribute: (name, value) => { attributes[name] = value; },
      appendChild: (node) => added.push(node),
    };
    const document = {
      createElement: () => ({ noModule: false, getContext: () => ({}), replaceChildren() {}, style: {} }),
      getElementById: (id) => (id === 'unsupported' ? unsupported : added.find((node) => node.id === id) ?? null),
    };
    const listeners = [];
    let reloads = 0;
    const window = {
      console,
      Promise,
      PointerEvent: class {},
      ResizeObserver: class {},
      matchMedia: () => ({ addEventListener() {} }),
      addEventListener: (type, fn, capture) => listeners.push({ type, fn, capture }),
      location: { reload: () => { reloads += 1; } },
    };
    new Function('window', 'document', 'navigator', script())(window, document, { languages: [language] });
    return {
      window,
      listeners,
      added,
      fail: (target) => listeners.forEach(({ fn }) => fn({ target })),
      shown: () => ({ title: nodes.h1.textContent, text: nodes.p.textContent, ...attributes }),
      reloads: () => reloads,
    };
  }

  test('every language of the game has its own text', () => {
    const titles = LOCALES.map(({ id }) => shownFor(id).title);
    assert.ok(titles.every(Boolean));
    assert.equal(new Set(titles).size, LOCALES.length);
  });

  test('Arabic is shown from right to left, and an unknown language gets English', () => {
    assert.equal(shownFor('ar-EG').dir, 'rtl');
    assert.equal(shownFor('sv-SE').title, shownFor('en-GB').title);
  });

  test('a game file that does not arrive brings a message and a Reload button, once', () => {
    const page = working('nl-NL');
    assert.equal(page.window.__PIP_UNSUPPORTED__, undefined);
    // Only the capture phase hears a script element fail.
    assert.deepEqual(page.listeners.map(({ type, capture }) => [type, capture]), [['error', true]]);
    page.fail(BUNDLE);
    page.fail(BUNDLE);
    assert.equal(page.shown().title, 'Laden is niet gelukt');
    assert.deepEqual(page.added.map((node) => node.textContent), ['Opnieuw laden']);
    page.added[0].onclick();
    assert.equal(page.reloads(), 1);
  });

  test('other errors leave the loading screen alone', () => {
    const page = working('nl-NL');
    for (const target of [page.window, { tagName: 'IMG' }, { tagName: 'SCRIPT', type: '' }, undefined]) page.fail(target);
    assert.equal(page.shown().title, undefined);
    assert.deepEqual(page.added, []);
  });

  test('the loading message speaks every language of the game', () => {
    const titles = LOCALES.map(({ id }) => {
      const page = working(id);
      page.fail(BUNDLE);
      assert.ok(page.shown().text, id);
      assert.ok(page.added[0].textContent, id);
      assert.equal(page.shown().dir, id === 'ar' ? 'rtl' : undefined, id);
      return page.shown().title;
    });
    assert.ok(titles.every(Boolean));
    assert.equal(new Set(titles).size, LOCALES.length);
  });

  test('a second language counts when the first is not spoken, and the screen says which it shows', () => {
    assert.equal(shownFor(['sv-SE', 'nl-BE']).lang, 'nl');
    assert.equal(shownFor(['en-US', 'nl']).lang, 'en');
    assert.equal(shownFor('zh-TW').lang, 'zh-Hans');
  });
}
