import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, glide, rise, settle, smooth } from 'pips-engine/feel/ease.js';

test('every ease goes from 0 to 1, never back, and stays there', () => {
  for (const ease of [clamp, glide, rise, settle, smooth]) {
    assert.equal(ease(-2), 0, ease.name);
    assert.equal(ease(0), 0, ease.name);
    assert.equal(ease(1), 1, ease.name);
    assert.equal(ease(3), 1, ease.name);
    let last = 0;
    for (let k = 0.05; k <= 1; k += 0.05) {
      assert.ok(ease(k) >= last, `${ease.name} at ${k}`);
      last = ease(k);
    }
  }
});
