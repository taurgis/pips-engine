/** The rules for a game's code, run on a game of a few files that keeps them all. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { after } from 'node:test';
import { repository } from '../../testing/files.mjs';
import { buttonSizeRules, fileSizeRules, importRules, moduleRules, oldNameRules } from '../../testing/code-rules.js';

const FILES = {
  'index.html': '<html></html>\n',
  'public/a.txt': 'a\n',
  'src/main.js': "import { run } from './app/game.js';\nrun();\n",
  'src/app/game.js': "import { createState } from './state.js';\nexport const run = () => createState();\n",
  'src/app/state.js': "import { saveStore } from '../platform/store.js';\nexport const createState = () => saveStore({});\nexport const LIST = [];\n",
  'src/platform/store.js': "export const saveStore = (data) => window.localStorage.setItem('a', JSON.stringify(data));\n",
  'src/ui/base/buttons.css': ':root { --button: 64px; }\n.btn { height: var(--button); }\n',
  'tests/a.test.js': '\n',
  'tools/a.mjs': '\n',
};

const folder = mkdtempSync(join(tmpdir(), 'pip-kit-'));
for (const [file, text] of Object.entries(FILES)) {
  mkdirSync(dirname(join(folder, file)), { recursive: true });
  writeFileSync(join(folder, file), text);
}
after(() => rmSync(folder, { recursive: true, force: true }));
const repo = repository(pathToFileURL(`${folder}/`));

importRules({ repo, table: { rules: { platform: [], shared: [], render: ['shared/'], ui: ['ui/base/', 'shared/'] }, packages: {} } });
moduleRules({ repo, modules: { 'app/game.js': ['run'] }, lists: [['app/state.js', 'LIST']] });
fileSizeRules({ repo });
oldNameRules({ repo, old: (line) => /octopus/.test(line), credit: /Pip’s Before/, found: ['an octopus'], clean: ['a fox'] });
buttonSizeRules({ repo, engine: false });
