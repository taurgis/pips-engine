import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from '../../testing/browser/gate.mjs';
import { challengeWords, hardChallenge, makeChallenge } from '../../src/ui/base/parental-gate.js';

/** A page with one question on it, that notes which keys were pressed. */
const pageAsking = (words) => ({
  pressed: [],
  locator: () => ({ textContent: async () => `${words} =\u00a0?` }),
  async click(selector) { this.pressed.push(selector.match(/gate-(\w+)/)[1]); },
});

test('the browser tests can answer the question of every game, the harder one too', async () => {
  for (const ask of [makeChallenge, hardChallenge]) {
    for (let i = 0; i < 100; i += 1) {
      const challenge = ask();
      const page = pageAsking(challengeWords(challenge, 'nl').words);
      await answerGate(page);
      assert.deepEqual(page.pressed, [...String(challenge.answer), 'ok']);
    }
  }
});
