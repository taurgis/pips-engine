import test from 'node:test';
import assert from 'node:assert/strict';
import { createMerge, mergeCounts, mergeList, mergeNumbers } from '../../src/app/merge.js';

const today = (day, patch = {}) => ({ day, seconds: 0, bonus: 0, levels: 0, sinceBreak: 0, ...patch });
const save = (patch = {}) => ({ solved: [], feats: [], help: {}, muted: true, playToday: today('2026-12-22'), ...patch });
const merge = createMerge({ counts: 'levels', fields: { solved: mergeNumbers, feats: mergeList, help: mergeCounts } });

test('nothing changed here: the other tab’s save comes over whole', () => {
  const base = save({ solved: [1, 2], help: { together: 1 } });
  const theirs = save({ solved: [], muted: false });
  assert.deepEqual(merge(base, base, theirs), theirs);
});

test('a later day wins over an earlier one', () => {
  const base = save({ playToday: today('2026-12-21', { seconds: 500 }) });
  const later = today('2026-12-22', { seconds: 9 });
  const older = today('2026-12-21', { seconds: 700 });
  assert.deepEqual(merge(base, save({ playToday: later }), save({ playToday: older })).playToday, later);
  assert.deepEqual(merge(base, save({ playToday: older }), save({ playToday: later })).playToday, later);
});

test('a break reminder given here starts the count again', () => {
  const at = (sinceBreak, levels) => save({ playToday: today('2026-12-22', { sinceBreak, levels }) });
  assert.equal(merge(at(4, 4), at(0, 5), at(4, 6)).playToday.sinceBreak, 0);
  assert.equal(merge(at(4, 4), at(0, 5), at(4, 6)).playToday.levels, 7);
});

test('a game that counts days adds up its days', () => {
  const days = createMerge({ counts: 'days' });
  const at = (count) => ({ playToday: { day: '2026-12-22', seconds: 0, bonus: 0, days: count, sinceBreak: 0 } });
  assert.equal(days(at(1), at(2), at(3)).playToday.days, 4);
});

test('lists of both tabs stay, what this one added on top, numbers in order', () => {
  const base = save({ feats: ['shortest'], solved: [3] });
  const ours = save({ feats: ['shortest', 'chain', 'own'], solved: [3, 1] });
  const theirs = save({ feats: ['shortest', 'own', 'crowd'], solved: [3, 5] });
  assert.deepEqual(merge(base, ours, theirs).feats, ['shortest', 'own', 'crowd', 'chain']);
  assert.deepEqual(merge(base, ours, theirs).solved, [1, 3, 5]);
  assert.deepEqual(merge(base, base, save({ feats: [] })).feats, [], 'starting again there is not undone');
});

test('each name keeps the number that was counted last: here what changed here, there the rest', () => {
  const base = save({ help: { together: 1, order: 2 } });
  const ours = save({ help: { together: 2, order: 2, glow: 1 } });
  const theirs = save({ help: { together: 1, order: 1, sleeper: 3 } });
  assert.deepEqual(merge(base, ours, theirs).help, { together: 2, order: 1, sleeper: 3, glow: 1 });
  assert.deepEqual(merge(base, base, save({ help: {} })).help, {}, 'starting again there is not undone');
});

test('a game lays a field of its own, and every other field goes to whoever changed it', () => {
  const hill = createMerge({ counts: 'levels', fields: { hill: (base, ours, theirs) => `${base}${ours}${theirs}` } });
  const at = (patch) => save({ hill: 'a', halfway: null, ...patch });
  const merged = hill(at(), at({ hill: 'b', muted: false }), at({ hill: 'c', halfway: 'x' }));
  assert.equal(merged.hill, 'abc');
  assert.equal(merged.muted, false);
  assert.equal(merged.halfway, 'x');
});
