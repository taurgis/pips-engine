import test from 'node:test';
import assert from 'node:assert/strict';
import { countsTable, risen } from '../../tools/compare/counts.mjs';

const counts = (more = {}) => ({ 'balanced level 1': { calls: 20, triangles: 30000, programs: 31, later: 0, litter: 128, ...more } });

test('only what goes up by more than a tenth is named', () => {
  assert.deepEqual(risen(counts(), counts({ calls: 22, triangles: 100, litter: 140 })), []);
  assert.deepEqual(risen(counts(), counts({ calls: 23, later: 2 })), ['balanced level 1: calls 20 to 23', 'balanced level 1: later 0 to 2']);
});

test('the table shows before and after where they differ', () => {
  assert.match(countsTable(counts(), counts({ calls: 23 })), /\| balanced level 1 \| 20 > 23 \| 30000 \| 31 \| 0 \| 128 \|/);
});
