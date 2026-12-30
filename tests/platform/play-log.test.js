/** The days before today, for the grown-ups corner. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanLog, fileDay, LOG_DAYS, mergeLog, playedDays } from '../../src/platform/play-log.js';
import { createPlayLimits, levelLimits } from '../../src/platform/play-limits.js';
import { localDay } from '../../src/platform/play-time.js';
import { createStore } from '../../src/platform/store.js';
import { fakeStore } from './fake-store.js';

const at = (text) => new Date(`${text}T15:00:00`);
const save = (playToday, playLog = {}) => ({ playToday: { bonus: 0, sinceBreak: 0, ...playToday }, playLog });

test('a day goes into the log once, when a later day begins', () => {
  const before = save({ day: '2026-12-29', seconds: 640, levels: 3 });
  assert.deepEqual(fileDay(before, at('2026-12-29')), {}, 'the day is not over');
  const now = at('2026-12-30');
  const after = { ...before, ...fileDay(before, now), playToday: levelLimits.add(before, 1, now) };
  assert.deepEqual(after.playLog, { '2026-12-29': [640, 3] });
  assert.equal(after.playToday.day, '2026-12-30');
  assert.deepEqual(fileDay(after, now), {});
});

test('a game without the field keeps no log', () => {
  assert.deepEqual(fileDay({ playToday: { day: '2026-12-29', seconds: 60, levels: 1 } }, at('2026-12-30')), {});
});

test('a game of days files its days', () => {
  const limits = createPlayLimits({ counts: 'days' });
  assert.deepEqual(fileDay(save({ day: '2026-12-29', seconds: 60, days: 2 }), at('2026-12-30'), limits.counts).playLog, { '2026-12-29': [60, 2] });
});

test('the last 28 days with play stay, and nothing from a clock that was ahead', () => {
  const october = Array.from({ length: 28 }, (_, i) => [`2026-10-${String(i + 1).padStart(2, '0')}`, [60, 1]]);
  const log = { ...Object.fromEntries(october), '2027-03-01': [60, 1] };
  const { playLog } = fileDay(save({ day: '2026-12-29', seconds: 60, levels: 1 }, log), at('2026-12-30'));
  assert.deepEqual(Object.keys(playLog), [...october.slice(1).map(([day]) => day), '2026-12-29']);
  const shown = playedDays({ playLog }, LOG_DAYS, at('2026-12-30')).filter(({ minutes }) => minutes);
  assert.deepEqual(shown.map(({ day }) => day), ['2026-12-29'], 'the page shows the last four weeks of the calendar');
});

test('a clock that is far ahead once does not empty the history', () => {
  const log = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`2026-12-${String(i + 1).padStart(2, '0')}`, [600, 3]]));
  let now = { ...save({ day: '2026-12-21', seconds: 300, levels: 2 }, log) };
  const tick = (day) => {
    const date = at(day);
    now = { ...now, ...fileDay(now, date), playToday: levelLimits.add(now, 60, date) };
  };
  tick('2027-06-01');
  tick('2027-06-02');
  tick('2026-12-22');
  assert.equal(Object.keys(now.playLog).length, 21, 'all days up to the wrong date, none of the wrong ones');
  assert.equal(playedDays(now, 7, at('2026-12-22'))[5].minutes, 5);
});

test('the week ends today and has the days without play too, over a change of the clock', () => {
  const days = playedDays(save({ day: '2026-10-27', seconds: 130, levels: 1 }, { '2026-10-24': [600, 2] }), 7, at('2026-10-27'));
  assert.deepEqual(days.map(({ day }) => day), ['21', '22', '23', '24', '25', '26', '27'].map((n) => `2026-10-${n}`));
  assert.deepEqual(days.map(({ minutes }) => minutes), [0, 0, 0, 10, 0, 0, 2]);
});

test('anything in a save gives a safe log', () => {
  assert.deepEqual(cleanLog(null), {});
  assert.deepEqual(cleanLog({ no: [1, 1], '2026-12-01': 'x', '2026-12-03': [-4, 2], '2026-12-02': [61.7, 'x'] }), { '2026-12-02': [61, 0] });
});

test('two tabs: starting again in one is not undone by the other', () => {
  const log = { '2026-12-28': [60, 1] };
  assert.deepEqual(mergeLog(log, log, {}), {});
  assert.deepEqual(mergeLog(log, { ...log, '2026-12-29': [90, 1] }, {}), { '2026-12-29': [90, 1] });
});

test('two tabs: a day that both have filed counts once', () => {
  assert.deepEqual(mergeLog({}, { '2026-12-28': [60, 1], '2026-12-29': [300, 2] }, { '2026-12-29': [200, 1] }), { '2026-12-28': [60, 1], '2026-12-29': [300, 2] });
});

test('starting again: a day that is over leaves the page, and today’s time stays', () => {
  fakeStore();
  const { resetProgress } = createStore({ key: 'k', game: 'g', sanitize: (input) => /** @type {any} */ (input), fresh: () => ({ playLog: {} }) });
  const now = new Date();
  const playToday = { day: localDay(now), seconds: 600, bonus: 0, levels: 1, sinceBreak: 1 };
  assert.deepEqual(resetProgress({ playToday, playLog: { '2026-12-01': [60, 1] } }), { playToday, playLog: {} });
  const old = resetProgress({ playToday: { ...playToday, day: '2026-01-01' }, playLog: {} });
  assert.deepEqual([old.playToday.day, old.playToday.seconds], ['', 600]);
  assert.equal(playedDays(old).reduce((sum, day) => sum + day.minutes, 0), 0);
});
