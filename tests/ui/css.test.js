/** What only an older Safari or a small finger shows, so a browser test never does. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { filesIn, root } from '../helpers/files.mjs';

test('a button stretches what is in it, also before Safari 26', () => {
  assert.match(readFileSync(join(root, 'src/ui/base/buttons.css'), 'utf8'), /^button \{ align-items: stretch; \}$/m);
});

test('no shared style sheet makes a button smaller than 44 px', () => {
  const small = filesIn('src/ui', ['.css']).flatMap((file) => [...readFileSync(join(root, file), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    // A part inside a button (an icon, a ::before) is not the button.
    .filter(([, selector]) => selector.split(',').some((part) => /(^|[^\w-])(button\b|\.btn\b|\.btn-|\.modal-close\b|\.gate-key)/
      .test(part.trim().split(/[\s>+~]+/).pop().split('::')[0])))
    .flatMap(([, selector, body]) => [...body.matchAll(/(?:^|;)\s*(?:min-|max-)?(?:width|height)\s*:\s*(\d+)px/g)]
      .filter(([, pixels]) => Number(pixels) > 0 && Number(pixels) < 44)
      .map(([found]) => `${file}: ${selector.trim()} ${found}`)));
  assert.deepEqual(small, []);
});

test('Korean words stay whole where a component lets a word break', () => {
  assert.match(readFileSync(join(root, 'src/ui/base/variables.css'), 'utf8'), /^:root:lang\(ko\) \* \{ word-break: keep-all !important;/m);
});
