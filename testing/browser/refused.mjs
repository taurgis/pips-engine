/** A graphics chip that refuses the shaders, played in a real browser: a grown-up is told what was wrong. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, PORTRAIT, servePreview } from './game.mjs';

/**
 * `refusedTests(options)` makes the test of a board that cannot be drawn.
 *
 * `canvas`: the id of the board's canvas. `play`: the button that leads there. `words`: what the
 * notice says in English. `port`: where to serve.
 */
export function refusedTests({
  canvas = 'scene', play = '.home [data-key="play"]', words = 'Something cannot be drawn here. Please show this to a grown-up.', port = 4199,
} = {}) {
  test('a level whose shaders are refused says so instead of staying empty', { timeout: 90_000 }, async () => {
    const server = await servePreview(port);
    const browser = await launch();
    try {
      const page = await browser.newPage({ viewport: PORTRAIT, hasTouch: true, locale: 'en-US' });
      await page.addInitScript((id) => {
        // Only the board's canvas: the start screen has a renderer of its own.
        const source = WebGL2RenderingContext.prototype.shaderSource;
        WebGL2RenderingContext.prototype.shaderSource = function (shader, text) {
          const board = /** @type {HTMLCanvasElement} */ (this.canvas).id === id;
          return source.call(this, shader, board ? `${text}\nnot a shader` : text);
        };
      }, canvas);
      await page.goto(server.resolvedUrls.local[0]);
      // The board is made ready behind the start screen or when a level opens, whichever comes first: the
      // notice may already lie over the button, so the button is pressed from inside the page.
      await page.locator(play).dispatchEvent('click');
      await page.waitForSelector('.notice-detail', { timeout: 60_000 });
      assert.equal(await page.textContent('.notice p'), words);
      assert.match(await page.textContent('.notice-detail') ?? '', /.+ · .+/);
      // As long as a person takes: sooner, the game can take it for the tap that opened the level.
      await page.waitForTimeout(600);
      await page.click('.notice .btn:last-child');
      assert.equal(await page.locator('.notice').count(), 0);
    } finally {
      await browser.close();
      await server.close();
    }
  });
}
