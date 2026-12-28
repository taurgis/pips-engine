/** The sum that stands between a child and the grown-ups corner, answered in a browser. */
import { challengeWords } from '../../src/ui/base/parental-gate.js';
import { key } from './game.mjs';

/** Every sum the gate can ask. */
const sums = () => {
  const all = [];
  for (let a = 6; a <= 58; a++) {
    for (let b = 6; b <= 58; b++) {
      if (a <= 9 && b <= 9) all.push({ kind: 'times', a, b, answer: a * b });
      if (a >= 13 && b >= 13) all.push({ kind: 'plus', a, b, answer: a + b });
    }
  }
  return all;
};

/**
 * Do the sum, as the grown-up would.
 * @param {import('playwright').Page} page
 * @param {{ locale?: string, press?: (selector: string) => Promise<unknown> }} [options] `press`: how a
 *   key of the pad is pressed, a real click unless the game has a reason for another
 */
export async function answerGate(page, { locale = 'nl', press = (selector) => page.click(selector) } = {}) {
  const asked = (await page.locator('.gate-sum').textContent()).replace(/\s*=.*$/, '');
  const { answer } = sums().find((sum) => challengeWords(sum, locale).words === asked);
  for (const digit of String(answer)) await press(key(`gate-${digit}`));
  await press(key('gate-ok'));
}
