/** The privacy page in a real browser: opened from the grown-ups corner, and by its own address without a network. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from './gate.mjs';
import { key, LANDSCAPE, PORTRAIT, shot } from './game.mjs';

/**
 * `privacyTests(game, { name })` makes a test for each screen.
 *
 * `name`: the game's, as the page's title says it. `device(viewport)`: a fresh device on which the
 * start screen is there. `gate(page)`: answer the sum. `back`: what is seen again after "back".
 */
export function privacyTests(game, {
  name, screens = [['phone', PORTRAIT], ['tablet', LANDSCAPE]], device = (viewport) => game.open(viewport, {}),
  gate = answerGate, back = key('settings'),
}) {
  for (const [screen, viewport] of screens) {
    test(`${screen}: the privacy page opens from the corner and offline by its own address`, { timeout: 120_000 }, async () => {
      const { context, page, problems } = await device(viewport);
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      // The reload puts the page under the worker's care.
      await page.reload();
      await game.ready(page);

      await page.click(key('settings'));
      await page.click(key('grownups'));
      await gate(page);
      await page.click(key('tab-about'));
      await shot(page, `privacy-about-${screen}`);
      const [privacy] = await Promise.all([context.waitForEvent('page'), page.click(key('privacy'))]);
      await privacy.waitForSelector('section.current');
      const shown = privacy.locator('section.current');
      assert.equal(await shown.getAttribute('lang'), 'nl', 'in the language of the game');
      assert.equal(await shown.count(), 1);
      assert.ok(await privacy.locator('.contact a[href^="mailto:"]').isVisible());
      await shot(privacy, `privacy-page-${screen}`);
      await privacy.close();

      // By its address, with no network: the worker must not answer with the game.
      await context.setOffline(true);
      const alone = await context.newPage();
      await alone.setViewportSize(viewport);
      await alone.goto(`${game.url}privacy.html#en`);
      assert.equal(await alone.locator('h1:visible').textContent(), `Privacy · ${name}`);
      // This build has no Sentry address.
      assert.doesNotMatch(await alone.content(), /sentry/i);
      await alone.click('.back:visible');
      await alone.waitForSelector(back);
      assert.deepEqual(problems, []);
      await context.close();
    });
  }
}
