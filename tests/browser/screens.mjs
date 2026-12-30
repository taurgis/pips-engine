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

async function finds(html, screens = { start: null }) {
  const server = createServer((request, response) => response.end(request.url === '/' ? html : ''));
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const browser = await playwright.chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  try {
    return await lookAround({ browser, url: `http://127.0.0.1:${server.address().port}/`, axe, screens, wait: 100 });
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

// The park of a game may take seconds to come, and the start screen stays up meanwhile.
const SLOW = page(`<div id="home"><p style="font-size:12px">small print</p><button data-key="play" style="width:48px;height:48px;font-size:16px"
 onclick="setTimeout(() => { document.getElementById('home').hidden = true; }, 800)">Go</button></div>`);

test('a screen that takes a while is looked at once it is there', async () => {
  const early = await finds(SLOW, { play: 'play' });
  assert.match(early.join('\n'), /play 375: letter under 14 px: p/);
  assert.deepEqual(await finds(SLOW, { play: { open: 'play', until: '#home[hidden]' } }), []);
});

test('a screen that takes more than one button is played to by the game', async () => {
  const TWO = page(`<button data-key="play" style="width:48px;height:48px;font-size:16px"
 onclick="this.insertAdjacentHTML('afterend', '<button data-key=&quot;go&quot; style=&quot;width:48px;height:48px;font-size:16px&quot;>On</button><p style=&quot;font-size:12px&quot;>small print</p>')">Go</button>`);
  const round = { open: async (tab) => { await tab.click('[data-key="play"]'); await tab.click('[data-key="go"]'); } };
  assert.match((await finds(TWO, { round })).join('\n'), /round 375: letter under 14 px: p/);
  assert.match((await finds(TWO, { round: { open: async () => { throw new Error('nothing there'); } } })).join('\n'), /could not look: nothing there/);
});
