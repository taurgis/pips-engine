/** Parts of ten, the first lessons, and the two rules for which levels are open. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createJourney, oneBehind, partByPart } from '../../src/shared/journey.js';

const upTo = (last) => Array.from({ length: last }, (_, i) => i + 1);
const parts = createJourney({ rule: partByPart() });
const behind = createJourney({ rule: oneBehind() });

test('parts of ten levels, and the level at a place', () => {
  assert.deepEqual([1, 10, 11, 200].map(parts.partOf), [1, 1, 2, 20]);
  assert.equal(parts.levelAt(3, 2), 22);
  const eight = createJourney({ size: 8, rule: oneBehind() });
  assert.deepEqual([eight.partOf(9), eight.levelAt(2, 1)], [2, 9]);
});

test('the first lessons open one at a time, under both rules', () => {
  for (const journey of [parts, behind]) {
    for (let id = 1; id <= 4; id++) {
      const solved = upTo(id - 1);
      assert.equal(journey.isOpen(id, solved), true);
      assert.equal(journey.isOpen(id + 1, solved), false, `level ${id + 1} after ${id - 1} solved`);
      assert.equal(journey.nextLevel(solved, 10), id);
      assert.equal(journey.otherLevel(solved, 10), null);
    }
  }
  const none = createJourney({ firstLessons: 0, rule: oneBehind() });
  assert.equal(none.isOpen(2, [1]), true);
});

test('part by part: two unsolved may lie before an open one, and eight open the next part', () => {
  assert.equal(parts.isOpen(5, upTo(4)), true);
  assert.equal(parts.isOpen(7, upTo(4)), true);
  assert.equal(parts.isOpen(8, upTo(4)), false);
  assert.equal(parts.isOpen(11, upTo(7)), false);
  assert.equal(parts.isOpen(11, upTo(8)), true);
  assert.equal(parts.isOpen(12, upTo(8)), false);
  assert.equal(parts.isOpen(12, [...upTo(8), 11]), true);
  assert.deepEqual([parts.nextLevel(upTo(4), 10), parts.otherLevel(upTo(4), 10)], [5, 6]);
  const tight = createJourney({ rule: partByPart({ opensNext: 10, mayMiss: 0 }) });
  assert.equal(tight.isOpen(7, upTo(5)), false);
  assert.equal(tight.isOpen(11, upTo(9)), false);
});

test('part by part: Next goes on after the highest solved level, and comes back for what was left', () => {
  const skipped = [1, 2, 3, 4, 6];
  assert.equal(parts.nextLevel(skipped, 10), 7);
  assert.equal(parts.otherLevel(skipped, 10), 8);
  assert.equal(parts.nextLevel([1, 2, 3, 4, 6, 7, 8, 9, 10], 10), 5);
  assert.equal(parts.nextLevel(upTo(10), 10), 1);
  assert.equal(parts.otherLevel(upTo(10), 10), null);
});

test('one behind: one unsolved may lie before, the first of a part comes first, and Next is what waits first', () => {
  assert.equal(behind.isOpen(6, upTo(4)), true);
  assert.equal(behind.isOpen(7, upTo(4)), false);
  assert.equal(behind.isOpen(11, upTo(9)), true);
  assert.equal(behind.isOpen(12, upTo(9)), false);
  const skipped = [1, 2, 3, 4, 6];
  assert.deepEqual([behind.nextLevel(skipped, 10), behind.otherLevel(skipped, 10)], [5, 7]);
  assert.deepEqual([behind.nextLevel(upTo(10), 10), behind.otherLevel(upTo(10), 10)], [1, null]);
});

test('a solved level stays open', () => {
  assert.equal(parts.isOpen(15, [15]), true);
  assert.equal(behind.isOpen(15, [15]), true);
});

test('the part that a level completes, and the parts that are complete', () => {
  assert.equal(parts.completedPart(upTo(9), 10), 1);
  assert.equal(parts.completedPart(upTo(10), 10), null);
  assert.equal(parts.completedPart(upTo(8), 10), null);
  assert.equal(parts.completedPart([...upTo(10), 11, 12, 13, 14, 15, 16, 17, 18, 19], 20), 2);
  assert.deepEqual(parts.finishedParts([...upTo(10).map((n) => n + 20), ...upTo(10), 11]), [1, 3]);
  assert.deepEqual(parts.finishedParts([]), []);
});
