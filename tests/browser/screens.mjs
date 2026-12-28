/**
 * The screen check of the games (tools/check/screens.mjs) on a page of its own:
 * it has to find what is wrong there, and nothing on a page that is right.
 * Needs a browser, so it is not part of `npm test`: `node --test tests/browser/screens.mjs`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import axe from 'axe-core';
import * as playwright from 'playwright';
import { lookAround } from 'pips-engine/check/screens.mjs';

const page = (body) => `<!doctype html><html lang="en"><title>Game</title><main><h1>Game</h1>
<div id="loading" class="is-done"></div>${body}</main></html>`;
const RIGHT = page('<button data-key="play" style="width:48px;height:48px;font-size:16px">Go</button>');
const WRONG = page(`<p style="font-size:12px">small print</p><button data-key="play" style="width:30px;height:30px"></button>
<p hidden style="font-size:8px">not seen</p><script>console.error('broken')</script>`);

async function finds(html) {
  const server = createServer((request, response) => response.end(request.url === '/' ? html : ''));
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const browser = await playwright.chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  try {
    return await lookAround({ browser, url: `http://127.0.0.1:${server.address().port}/`, axe, screens: { start: null }, wait: 100 });
  } finally {
    await browser.close();
    server.close();
  }
}

test('a page that is right has nothing to say', async () => {
  assert.deepEqual(await finds(RIGHT), []);
});

test('a small letter, a small button, a button without a name and an error are found', async () => {
  const found = (await finds(WRONG)).join('\n');
  for (const said of [/start 375: error: broken/, /letter under 14 px: p/, /target under 44 px: button\[play\]/, /axe button-name: /]) {
    assert.match(found, said);
  }
  assert.doesNotMatch(found, /not seen|8 px/);
});
