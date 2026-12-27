import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rules = (file) => readFileSync(new URL(`../../src/feel/${file}`, import.meta.url), 'utf8')
  .split('\n').filter((line) => /^\.pip-\S*\.is-calm\S* \{ animation: pip-/.test(line));

test('the calm fades hold against a game that stops every animation when calm', () => {
  const calm = [...rules('touch.css'), ...rules('passage.css')];
  assert.equal(calm.length, 4, 'the ring twice, the wave in and out');
  for (const rule of calm) assert.match(rule, /!important; \}$/);
});
