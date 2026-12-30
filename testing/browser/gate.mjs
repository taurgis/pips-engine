/** The sum that stands between a child and the grown-ups corner, answered in a browser. */
import { challengeWords } from '../../src/ui/base/parental-gate.js';
import { everySum } from '../sums.js';
import { key } from './game.mjs';

/**
 * Do the sum, as the grown-up would.
 * @param {import('playwright').Page} page
 * @param {{ locale?: string, press?: (selector: string) => Promise<unknown> }} [options] `press`: how a
 *   key of the pad is pressed, a real click unless the game has a reason for another
 */
export async function answerGate(page, { locale = 'nl', press = (selector) => page.click(selector) } = {}) {
  const asked = (await page.locator('.gate-sum').textContent()).replace(/\s*=.*$/, '');
  const { answer } = everySum().find((sum) => challengeWords(sum, locale).words === asked);
  for (const digit of String(answer)) await press(key(`gate-${digit}`));
  await press(key('gate-ok'));
}
