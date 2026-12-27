/** The card waits for the party, and a tap brings it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_AFTER, CARD_AFTER_CALM, createParty } from 'pips-engine/feel/party.js';

const run = (party, seconds) => {
  for (let t = 0; t < seconds - 1e-9; t += 1 / 60) party.step(1 / 60);
};

test('the card comes after the party, sooner in calm motion', () => {
  for (const [calm, after] of [[false, CARD_AFTER], [true, CARD_AFTER_CALM]]) {
    const party = createParty();
    const shown = [];
    party.start((skipped) => shown.push(skipped), { calm });
    run(party, after - 0.05);
    assert.deepEqual(shown, []);
    assert.equal(party.waiting, true);
    run(party, 0.1);
    assert.deepEqual(shown, [false]);
    assert.equal(party.waiting, false);
  }
});

test('a tap brings the card once, and says so', () => {
  const party = createParty();
  const shown = [];
  assert.equal(party.skip(), false);
  party.start((skipped) => shown.push(skipped));
  assert.equal(party.skip(), true);
  assert.equal(party.skip(), false);
  run(party, 2);
  assert.deepEqual(shown, [true]);
});

test('a level that is left gets no card', () => {
  const party = createParty();
  let shown = 0;
  party.start(() => { shown += 1; });
  party.drop();
  run(party, 2);
  assert.equal(shown, 0);
});
