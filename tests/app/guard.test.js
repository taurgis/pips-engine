/** What throws is reported, outside the game's steps, and the game goes on. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { guard, waited } from '../../src/app/guard.js';

/** What would be thrown again a moment later. */
function reported(context) {
  const errors = [];
  context.mock.method(globalThis, 'setTimeout', (run) => {
    try {
      run();
    } catch (error) {
      errors.push(error.message);
    }
  });
  return errors;
}

test('the answer comes back, and what throws answers nothing', (context) => {
  const errors = reported(context);
  assert.equal(guard(() => 7), 7);
  assert.equal(guard(() => { throw new Error('no sound'); }), undefined);
  assert.deepEqual(errors, ['no sound']);
});

test('a wait for an animation that fails still ends', async (context) => {
  const errors = reported(context);
  await waited(() => Promise.reject(new Error('cut short')));
  await waited(() => { throw new Error('missing'); });
  await waited(() => Promise.resolve());
  assert.deepEqual(errors, ['cut short', 'missing']);
});
