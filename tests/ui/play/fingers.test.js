/** Whether a finger or a key is at work (ui/play/fingers.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { watchFingers } from '../../../src/ui/play/fingers.js';

test('every finger and key is told, and the lift only when the last finger is gone', () => {
  const heard = new Map();
  globalThis.window = {
    addEventListener: (type, listener) => heard.set(type, listener),
    removeEventListener: (type) => heard.delete(type),
  };
  let touched = 0;
  let lifted = 0;
  const watch = watchFingers({ onTouch: () => { touched += 1; }, onLift: () => { lifted += 1; } });
  heard.get('pointerdown')({ pointerId: 1 });
  heard.get('pointerdown')({ pointerId: 2 });
  heard.get('keydown')({});
  assert.deepEqual([touched, lifted, watch.down], [3, 0, true]);
  heard.get('pointerup')({ pointerId: 1 });
  heard.get('pointercancel')({ pointerId: 2 });
  assert.deepEqual([lifted, watch.down], [1, false]);
  // The page never hears of this one again.
  heard.get('pointerdown')({ pointerId: 3 });
  heard.get('blur')();
  assert.deepEqual([lifted, watch.down], [2, false]);
  heard.get('blur')();
  assert.equal(lifted, 2);
  watch.stop();
  assert.equal(heard.size, 0);
  delete globalThis.window;
});
