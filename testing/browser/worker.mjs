/**
 * The very first visit: the page that brought the worker is not closed or reloaded, and the network
 * goes. What it had not loaded yet still comes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, PORTRAIT, servePreview } from './game.mjs';

/** `workerTests()` makes the test of the first visit without a network. `late`: a file the first page does not ask for. */
export function workerTests({ port = 4174, late = 'THIRD_PARTY_NOTICES.txt' } = {}) {
  test('the first page gets what it had not loaded yet, without a network', { timeout: 90_000 }, async () => {
    const server = await servePreview(port);
    const browser = await launch();
    try {
      const page = await browser.newPage({ viewport: PORTRAIT });
      await page.goto(server.resolvedUrls.local[0]);
      // The worker takes the page once it has stored all of the game.
      await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30_000 });
      await page.context().setOffline(true);
      // The licences in the grown-ups corner are asked for only when they are opened.
      assert.equal(await page.evaluate((file) => fetch(file).then((response) => response.ok, () => false), late), true);
    } finally {
      await browser.close();
      await server.close();
    }
  });
}
