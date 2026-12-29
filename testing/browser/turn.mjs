/** A phone on its side waits behind a picture; a tablet plays on, and its board gets the new shape. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, onATablet, PORTRAIT } from './game.mjs';

const SIDEWAYS = { width: 667, height: 375 };

async function playALevel(page) {
  await page.locator(key('play')).click();
  await page.locator(key('home')).waitFor();
}

/**
 * `turnTests(game, options)` makes the tests of a window that is turned or changes size.
 *
 * `game`: from `serveGame`. `open`: from the start screen to where something is drawn and there is a
 * button to see. `home`: that button. `canvas`: the id of the canvas that draws there. `ownSize: false`:
 * the canvas is always the whole window, so it cannot get a new size that the window knows nothing of.
 */
export function turnTests(game, { open = playALevel, home = key('home'), canvas = 'scene', ownSize = true } = {}) {
  /** Whether the canvas has the shape of the place it has on the page. */
  const unstretched = (page) => page.evaluate((id) => {
    const drawn = document.getElementById(id);
    return Math.abs((drawn.width / drawn.height) / (drawn.clientWidth / drawn.clientHeight) - 1) < 0.02;
  }, canvas);

  test('a phone on its side asks to be held upright, and the level waits', { timeout: 300_000 }, async () => {
    const { context, page, problems } = await game.open(PORTRAIT, undefined, { screen: PORTRAIT });
    await open(page);
    await page.setViewportSize(SIDEWAYS);
    await page.locator('.turn').waitFor();
    assert.ok((await page.locator('.turn-words').textContent()).length > 5);
    assert.equal(await page.locator(home).isVisible(), false);
    await page.setViewportSize(PORTRAIT);
    await page.locator('.turn').waitFor({ state: 'detached' });
    await page.locator(home).waitFor();
    await page.waitForTimeout(500);
    assert.ok(await unstretched(page));
    assert.deepEqual(problems, []);
    await context.close();
  });

  test('a tablet on its side plays on, and its board gets the new shape', { timeout: 300_000 }, async () => {
    const screen = { width: 768, height: 1024 };
    const { context, page, problems } = await game.open(screen);
    await onATablet(context);
    await page.reload();
    await game.ready(page);
    await open(page);
    await page.setViewportSize({ width: 1024, height: 521 });
    await page.waitForTimeout(500);
    assert.equal(await page.locator('.turn').count(), 0);
    assert.ok(await unstretched(page));
    assert.deepEqual(problems, []);
    await context.close();
  });

  if (ownSize) test('a canvas that gets a new size without a word from the window is drawn anew', { timeout: 300_000 }, async () => {
    const { context, page, problems } = await game.open(PORTRAIT);
    await open(page);
    await page.evaluate((id) => { document.getElementById(id).style.width = '60%'; }, canvas);
    await page.waitForTimeout(500);
    assert.ok(await unstretched(page));
    assert.deepEqual(problems, []);
    await context.close();
  });
}
