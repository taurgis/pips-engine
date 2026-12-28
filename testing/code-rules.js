/**
 * The rules every game holds its own code to: who may import what, what stays without a page or
 * chance, where the save is touched, how long a file is, how small a button may be and what is left
 * of the game it was copied from. Each function makes the tests from a few lines that a game says
 * about itself (docs/how-to.md, "A game takes the test kit"). The engine's tests/testing/ put
 * faults in them on purpose.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Comments out, so that what they say counts for nothing. */
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');

/** Only real imports and re-exports: `'from' in move` is code, not an import. */
const IMPORT = /(?:\b(?:import|export)\b[^'";()=]*?\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"\n]+)['"]/g;
export const importsOf = (text) => [...text.matchAll(IMPORT)].map((m) => m[1]);

/**
 * Which specifiers of a file of `src/` break the rules.
 *
 * @param {object} table
 * @param {Record<string, string[]>} table.rules what each part of src/ may import, besides itself
 * @param {Record<string, string[]>} table.packages which packages a part may import
 * @param {string[]} [table.folders] the parts of which every folder is a part of its own
 * @param {(path: string) => boolean} [table.free] a file that may import everything
 * @param {(path: string) => boolean} [table.closed] a file that may import nothing
 * @param {string[]} [table.whole] the folders that put the rest of their part together
 */
export function breachesBy({ rules, packages, folders = ['ui'], free = (path) => path === 'main.js' || path.startsWith('app/'),
  closed = (path) => path === 'polyfills.js' || path === 'contracts.js', whole = [] }) {
  return function breaches(file, specifiers) {
    const path = file.replace(/^src\//, '');
    if (free(path)) return [];
    if (closed(path)) return specifiers;
    const [first, second] = path.split('/');
    const own = folders.includes(first) ? `${first}/${second}/` : `${first}/`;
    const extra = whole.includes(own) ? [`${first}/`] : [];
    return specifiers.filter((specifier) => {
      if (!specifier.startsWith('.')) return !(packages[first] ?? []).some((pkg) => specifier.startsWith(pkg));
      const target = posix.join(posix.dirname(path), specifier);
      return !target.startsWith(own) && ![...(rules[first] ?? []), ...extra].some((allowed) => target.startsWith(allowed));
    });
  };
}

/** The features of ui/, each with what its class names start with. */
export const UI_FEATURES = { home: 'home', play: 'play', prompts: 'prompt', settings: 'settings' };

/**
 * Links that go around the import rules: one screen reading what another, or
 * ui/base, made. What they need to know, they are told or ask ui/base for.
 */
export function linksBy(features = UI_FEATURES, pageClasses = ['ui/base/calm.js', 'app/preferences.js']) {
  const texts = new RegExp(`['"\`](${Object.keys(features).join('|')})\\.[\\w$]`, 'g');
  return function links(file, text) {
    const path = file.replace(/^src\//, '');
    const found = [];
    const feature = /^ui\/(\w+)\//.exec(path)?.[1];
    if (feature in features) {
      for (const [, owner] of text.matchAll(texts)) {
        if (owner !== feature) found.push(`a text of ui/${owner}`);
      }
      const own = new RegExp(`^${features[feature]}(-|$)`);
      for (const [, , selector] of text.matchAll(/\b(?:querySelector(?:All)?|closest|matches)\??\.?\(\s*(['"`])(.*?)\1/g)) {
        for (const [, name] of selector.matchAll(/\.([A-Za-z][\w-]*)/g)) {
          if (!own.test(name)) found.push(`the class .${name}`);
        }
      }
    }
    if (!pageClasses.includes(path) && /\b(documentElement|body)\??\.classList/.test(text)) found.push('a class on the page');
    if (path !== 'ui/base/calm.js' && text.includes('prefers-reduced-motion')) found.push('its own reduced-motion query');
    if (/\bMutationObserver\b/.test(text)) found.push('a MutationObserver');
    return found;
  };
}

/** What a part without a page may not say. */
const PAGE_OR_CHANCE = /\b(document|window|navigator|localStorage)\s*[.[]|Math\.random/;

/**
 * The import rules of src/, the parts without a page or chance, the storage, the save and the links between screens.
 *
 * @param {object} game
 * @param {{ root: string, filesIn: (dir: string, extensions: string[]) => string[] }} game.repo of testing/files.mjs
 * @param {Parameters<typeof breachesBy>[0]} game.table
 * @param {[string, string[], string[]][]} [game.examples] a file, what it imports and what breaks the rules, on this game's table
 * @param {string[]} [game.pure] the folders of src/ without a DOM, chance or, with `pureThree: false`, Three.js
 * @param {boolean} [game.pureThree] whether those may import three
 * @param {RegExp} [game.pureAlso] what those may not say besides
 * @param {boolean} [game.storeMustTouch] the store is the only file, and it is one
 * @param {boolean} [game.bothSave] the state and the store both name the save
 * @param {Record<string, string>} [game.features] the folders of ui/ with the start of their class names
 */
export function importRules({ repo, table, examples = [], pure = ['core', 'levels', 'shared'], pureThree = true, pureAlso,
  storeMustTouch = false, bothSave = false, features = UI_FEATURES }) {
  const { root, filesIn } = repo;
  const source = (file) => code(readFileSync(join(root, file), 'utf8'));
  const breaches = breachesBy(table);
  const links = linksBy(features);

  test('every file in src/ keeps to the import rules', () => {
    const wrong = filesIn('src', ['.js'])
      .flatMap((file) => breaches(file, importsOf(source(file))).map((specifier) => `${file} imports ${specifier}`));
    assert.deepEqual(wrong, []);
  });

  test('the check itself notices a breach', () => {
    const cases = [
      ['src/core/rules.js', ['three', '../i18n/index.js', './solver.js'], ['three', '../i18n/index.js']],
      ['src/ui/play/index.js', ['../home/index.js', '../base/dom.js'], ['../home/index.js']],
      ['src/render/scene/BoardScene.js', ['../../audio/index.js'], ['../../audio/index.js']],
      ['src/shared/campaign.js', ['../i18n/index.js', './settings.js'], ['../i18n/index.js']],
      ...examples,
    ];
    for (const [file, specifiers, broken] of cases) assert.deepEqual(breaches(file, specifiers), broken, file);
    assert.deepEqual(importsOf("import a from './a.js';\nimport './b.css';\nimport {\n  c,\n} from './c.js';\nexport * from './d.js';\nimport('./e.js');"),
      ['./a.js', './b.css', './c.js', './d.js', './e.js']);
    assert.deepEqual(importsOf("if ('from' in move) rings[move.from].visible = true;"), []);
  });

  const where = pure.map((name) => `${name}/`);
  test(`${where.join(', ')} use no DOM and no Math.random()`, () => {
    const wrong = pure.flatMap((name) => filesIn(`src/${name}`, ['.js'])).filter((file) => {
      const text = source(file);
      return PAGE_OR_CHANCE.test(text) || (pureAlso?.test(text) ?? false)
        || (!pureThree && importsOf(text).some((specifier) => specifier.startsWith('three')));
    });
    assert.deepEqual(wrong, []);
  });

  test('only the store touches browser storage, and nobody clears it', () => {
    const files = filesIn('src', ['.js']);
    const touches = files.filter((file) => /localStorage/.test(source(file)));
    if (storeMustTouch) assert.deepEqual(touches, ['src/platform/store.js']);
    else assert.deepEqual(touches.filter((file) => file !== 'src/platform/store.js'), []);
    assert.deepEqual(files.filter((file) => /localStorage\??\.clear\s*\(/.test(source(file))), []);
  });

  test('only app/state.js stores the save', () => {
    const users = filesIn('src', ['.js']).filter((file) => /\bsaveStore\b/.test(source(file)));
    const owners = ['src/app/state.js', 'src/platform/store.js'];
    if (bothSave) assert.deepEqual(users.sort(), owners);
    else assert.deepEqual(users.filter((file) => !owners.includes(file)), []);
  });

  test('screens do not find each other through the page', () => {
    const wrong = filesIn('src', ['.js'])
      .flatMap((file) => links(file, source(file)).map((link) => `${file} reads ${link}`));
    assert.deepEqual(wrong, []);
  });

  test('the check itself notices each of those links', () => {
    const home = (text) => links('src/ui/home/index.js', text);
    assert.deepEqual(home("root.querySelector('.prompt-grownups')"), ['the class .prompt-grownups']);
    assert.deepEqual(home("document.querySelector('.modal')"), ['the class .modal']);
    assert.deepEqual(home("document.documentElement.classList.contains('calm')"), ['a class on the page']);
    assert.deepEqual(home('new window.MutationObserver(makeRoom)'), ['a MutationObserver']);
    assert.deepEqual(links('src/app/game.js', "document.documentElement.classList.contains('calm')"), ['a class on the page']);
    assert.deepEqual(links('src/ui/play/index.js', "document.documentElement.classList.contains('left-handed')"), ['a class on the page']);
    assert.deepEqual(links('src/ui/settings/child.js', "window.matchMedia('(prefers-reduced-motion: reduce)')"), ['its own reduced-motion query']);
    assert.deepEqual(links('src/ui/prompts/index.js', "t('settings.grownups')"), ['a text of ui/settings']);
    assert.deepEqual(links('src/ui/prompts/index.js', "t('base.grownups'); t(`prompts.${name}`); node.querySelector('.prompt-icon')"), []);
  });
}

/**
 * Every module of a game's table is there and offers the names it gives.
 *
 * @param {object} game
 * @param {{ root: string }} game.repo
 * @param {Record<string, string[]>} game.modules paths below src/
 * @param {[string, string][]} [game.lists] a module and the name of a list that others add a line to
 * @param {boolean} [game.functions] each name is a function; else only that it is there
 */
export function moduleRules({ repo, modules, lists = [], functions = true }) {
  const load = (path) => import(pathToFileURL(join(repo.root, 'src', path)).href);
  for (const [path, names] of Object.entries(modules)) {
    test(`${path} exports ${names.join(', ')}`, async () => {
      const module = await load(path);
      for (const name of names) {
        if (functions) assert.equal(typeof module[name], 'function', name);
        else assert.notEqual(module[name], undefined, name);
      }
    });
  }
  if (lists.length) {
    test('the lists that others add a line to are lists', async () => {
      for (const [path, name] of lists) {
        const module = await load(path);
        assert.ok(Array.isArray(module[name]), `${path} ${name}`);
      }
    });
  }
}

/**
 * No file is longer than `lines`, nor, with `width`, any line wider.
 *
 * @param {object} game
 * @param {{ root: string, filesIn: (dir: string, extensions: string[]) => string[] }} game.repo
 * @param {string[]} [game.dirs] the folders that are looked through
 * @param {string[]} [game.more] files outside them
 * @param {number} [game.lines]
 * @param {number} [game.width]
 */
export function fileSizeRules({ repo, dirs = ['src', 'tests', 'tools'], more = [], lines = 400, width }) {
  const { root, filesIn } = repo;
  const linesOf = (file) => readFileSync(join(root, file), 'utf8').replace(/\n$/, '').split('\n');
  const files = () => dirs.flatMap((dir) => filesIn(dir, ['.js', '.mjs', '.css', '.html'])).concat(more);

  test(`no file in ${dirs.map((dir) => `${dir}/`).join(', ')} is longer than ${lines} lines`, () => {
    assert.deepEqual(files().map((file) => ({ file, lines: linesOf(file).length })).filter((found) => found.lines > lines), []);
  });
  if (width) {
    test(`no line is longer than ${width} characters`, () => {
      const wide = files().flatMap((file) => linesOf(file)
        .map((line, i) => (line.length > width ? `${file}:${i + 1} (${line.length})` : null))
        .filter(Boolean));
      assert.deepEqual(wide, []);
    });
  }
}

/**
 * No name or thing of the game this one was copied from is left in what is shipped.
 *
 * @param {object} game
 * @param {{ root: string, filesIn: (dir: string, extensions: string[]) => string[] }} game.repo
 * @param {(line: string) => boolean} game.old whether a line names something of the other game
 * @param {RegExp} game.credit the line that credits the code
 * @param {(file: string) => boolean} [game.credited] the files that may hold it
 * @param {string[]} [game.found] lines the check must notice
 * @param {string[]} [game.clean] lines it must not
 */
export function oldNameRules({ repo, old, credit, credited = (file) => file === 'src/contracts.js' || file.endsWith('THIRD_PARTY_NOTICES.txt'),
  found = [], clean = [] }) {
  const { root, filesIn } = repo;
  const left = (file, line) => old(line) && !(credit.test(line) && credited(file));

  test('no name or thing of the other game in src/, public/ or index.html', () => {
    const files = ['index.html', ...filesIn('src', ['.js', '.css', '.html']), ...filesIn('public', ['.js', '.txt', '.svg', '.html'])];
    const wrong = files.flatMap((file) => readFileSync(join(root, file), 'utf8').split('\n')
      .filter((line) => left(file, line))
      .map((line) => `${file}: ${line.trim()}`));
    assert.deepEqual(wrong, []);
  });
  if (found.length) {
    test('the check itself notices a left-over, and not the words of this game', () => {
      for (const line of found) assert.ok(left('src/a.js', line), line);
      for (const line of clean) assert.ok(!left('src/a.js', line), line);
    });
  }
}

const SIZE = /^(min-|max-)?(width|height|inline-size|block-size)$/;
const BUTTON = /(^|[^\w-])(button\b|\.btn\b|\.btn-|\[role=.?button|\.modal-close\b)/;

/** The custom properties that are a plain pixel value, so that `var(--x)` can be read. */
export const variablesOf = (sheets) => new Map(sheets.flatMap((text) => [...text.matchAll(/(--[\w-]+)\s*:\s*([\d.]+)px\s*;/g)].map((m) => [m[1], m[2]])));

/** The sizes of button rules in a style sheet that are under `minimum` px. */
export function smallButtons(text, variables, minimum = 44) {
  const found = [];
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const targets = selector.split(',').map((part) => part.trim().split(/[\s>+~]+/).pop());
    // A part inside a button (an icon, a ::before) is not the button.
    if (!targets.some((part) => BUTTON.test(part) && !part.includes('::'))) continue;
    for (const declaration of body.split(';')) {
      const [name, ...rest] = declaration.split(':');
      if (!SIZE.test(name.trim())) continue;
      const value = rest.join(':').replace(/var\((--[\w-]+)[^)]*\)/g, (all, key) => (variables.has(key) ? `${variables.get(key)}px` : all));
      for (const [, number, unit] of value.matchAll(/([\d.]+)(px|rem|em)\b/g)) {
        const pixels = Number(number) * (unit === 'px' ? 1 : 16);
        if (pixels > 0 && pixels < minimum) found.push(`${selector.trim()} { ${declaration.trim()} }`);
      }
    }
  }
  return found;
}

/**
 * No style sheet makes a button smaller than `minimum` px.
 *
 * @param {object} game
 * @param {{ root: string, filesIn: (dir: string, extensions: string[]) => string[] }} game.repo
 * @param {boolean} [game.engine] also the style sheets of the engine's screens, which the game takes
 * @param {number|null} [game.base] the size of the base button (`--button`); null for a game without one
 */
export function buttonSizeRules({ repo, engine = true, base = 64, minimum = 44 }) {
  const { root, filesIn } = repo;
  const dirs = ['src', ...(engine ? ['node_modules/pips-engine/src/ui'] : [])];
  const sheets = () => dirs.flatMap((dir) => filesIn(dir, ['.css']))
    .map((file) => readFileSync(join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''));

  test(`no button is smaller than ${minimum} px`, () => {
    const css = sheets();
    const variables = variablesOf(css);
    assert.ok(css.length > 0, 'there are style sheets');
    assert.deepEqual(css.flatMap((text) => smallButtons(text, variables, minimum)), []);
  });

  test('the check itself notices a small button', () => {
    const variables = variablesOf(sheets());
    assert.equal(smallButtons('.btn--tiny { height: 32px; }', variables, minimum).length, 1);
    assert.equal(smallButtons('.hud button { min-width: 2rem }', variables, minimum).length, 1);
    assert.equal(smallButtons('.btn .icon { width: 20px; } .btn { min-height: var(--button-small); }', variables, minimum).length, 0);
  });

  if (base !== null) {
    test(`the base button is ${base} px`, () => {
      assert.equal(variablesOf(sheets()).get('--button'), String(base));
    });
  }
}
