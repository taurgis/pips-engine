/**
 * The measure of words that do not fit (testing/browser/words.mjs) on a page of its own: it has to find a
 * word that is too long for its button, and nothing where all fit.
 * Needs a browser, so it is not part of `npm test`: `node --test tests/browser/words.mjs`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as playwright from 'playwright';
import { differingLanguages, tightWords } from 'pips-engine/testing/browser/words.mjs';

const button = (key, style, text) => `<button data-key="${key}" style="width:90px;height:44px;padding:0;font:16px/1.2 sans-serif;${style}">${text}</button>`;
const page = (body) => `<!doctype html><html lang="nl"><meta charset="utf-8"><body>${body}</body></html>`;
const LONG = 'Achtbaanrondritten';
const RIGHT = page(`${button('short', '', 'Kaart')}${button('two', 'height:60px', 'Nog een keer')}
${button('soft', 'height:60px', 'Achtbaan&shy;rondrit')}${button('dash', 'height:60px', 'Achtbaan-ritje')}
${button('icon', '', '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">' + LONG + '</span>★')}
<button hidden>${LONG}</button><h1>Spelen</h1>`);
const WRONG = page(`${button('over', 'white-space:nowrap', LONG)}
${button('dots', '', `<span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${LONG}</span>`)}
${button('broken', 'height:60px;overflow-wrap:anywhere', LONG)}${button('tall', 'height:30px', 'een twee<br>drie vier<br>vijf zes')}`);

async function found(html, what) {
  const browser = await playwright.chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  try {
    const sheet = await browser.newPage({ viewport: { width: 375, height: 667 } });
    await sheet.setContent(html);
    return await tightWords(sheet, what);
  } finally {
    await browser.close();
  }
}

test('where every word fits there is nothing to say', async () => {
  assert.deepEqual(await found(RIGHT), []);
});

test('a word that is too long is found: past the edge, cut off, broken, or too tall', async () => {
  const said = (await found(WRONG)).join('\n');
  for (const line of [/^over .*px from the side$/m, /^dots .*cut off$/m, /^broken .*broken across two lines$/m, /^tall .*from the top or the bottom$/m]) {
    assert.match(said, line);
  }
});

test('a button that grows with its word past the screen is found, unless its row scrolls', async () => {
  const grown = button('grown', 'width:auto;white-space:nowrap', LONG.repeat(3));
  assert.match((await found(page(grown))).join('\n'), /^grown .*px off the screen$/);
  assert.deepEqual(await found(page(`<div style="width:300px;overflow-x:auto">${grown}</div>`)), []);
});

test('room to the edge is asked for where a button has a ring', async () => {
  const tight = page(button('tight', 'width:60px;white-space:nowrap', 'Kaarten'));
  assert.deepEqual(await found(tight), []);
  assert.match((await found(tight, { room: 8 })).join('\n'), /^tight "Kaarten": .*px from the side$/);
});

test('room above and below can be asked for too', async () => {
  const low = page(button('low', 'height:22px', 'Kaart'));
  assert.deepEqual(await found(low), []);
  assert.match((await found(low, { headroom: 4 })).join('\n'), /^low "Kaart": .*from the top or the bottom$/);
});

test('languages with the same words are looked at once', () => {
  const words = { en: ['Map'], fr: ['Map'], nl: ['Kaart'] };
  assert.deepEqual(differingLanguages(['en', 'fr', 'nl'], (locale) => words[locale]), ['en', 'nl']);
});
