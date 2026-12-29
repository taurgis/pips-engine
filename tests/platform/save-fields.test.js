import test from 'node:test';
import assert from 'node:assert/strict';
import { count, createFields, isObject } from '../../src/platform/save-fields.js';

const fields = createFields({
  volumes: { master: 1, music: 1, sfx: 0.8 }, locales: ['en', 'nl'], qualities: ['auto', 'saver'],
  limits: [0, 15, 30], breaks: [0, 3, 5], feats: ['own', 'shortest'],
});

test('the settings come in one order, which is part of the check of a save', () => {
  assert.deepEqual(Object.keys(fields.settings({})), [
    'muted', 'soundChosen', 'mix', 'locale', 'localeChosen', 'quality', 'calm', 'extraClear', 'readAloud', 'leftHanded',
    'parental', 'playToday', 'crashReports', 'crashPromptDismissed',
  ]);
});

test('nothing chosen gives the settings of a new player', () => {
  assert.deepEqual(fields.settings({}), {
    muted: true, soundChosen: false, mix: { master: 1, music: 1, sfx: 0.8 }, locale: 'en', localeChosen: false, quality: 'auto',
    calm: false, extraClear: false, readAloud: true, leftHanded: false, parental: { limitMin: 0, breakEvery: 0 },
    playToday: { day: '', seconds: 0, bonus: 0, levels: 0, sinceBreak: 0 }, crashReports: false, crashPromptDismissed: false,
  });
});

test('a bad setting falls back on its own', () => {
  const made = fields.settings({
    muted: false, mix: { master: 9, music: -1, sfx: 'loud' }, locale: 'xx', localeChosen: true, quality: 'ultra', calm: 'yes',
    parental: { limitMin: 7, breakEvery: 3 }, playToday: { day: 'today', seconds: -5, bonus: 1e9, levels: 2.7 }, crashReports: 'true',
  });
  assert.equal(made.muted, true, 'sound only plays when someone switched it on');
  assert.deepEqual(made.mix, { master: 1, music: 0, sfx: 0.8 });
  assert.deepEqual([made.locale, made.localeChosen, made.quality, made.calm, made.crashReports], ['en', false, 'auto', false, false]);
  assert.deepEqual(made.parental, { limitMin: 0, breakEvery: 3 });
  assert.deepEqual(made.playToday, { day: '', seconds: 0, bonus: 1440, levels: 2, sinceBreak: 0 });
});

test('what was chosen is kept', () => {
  const chosen = {
    muted: false, soundChosen: true, mix: { master: 0.5, music: 0, sfx: 1 }, locale: 'nl', localeChosen: true, quality: 'saver',
    calm: true, extraClear: true, readAloud: false, leftHanded: true, parental: { limitMin: 30, breakEvery: 5 },
    playToday: { day: '2026-12-28', seconds: 90, bonus: 15, levels: 4, sinceBreak: 2 }, crashReports: true, crashPromptDismissed: true,
  };
  assert.deepEqual(fields.settings(chosen), chosen);
});

test('levels are whole numbers, each once and in order', () => {
  assert.deepEqual(fields.levels([3, 1, 1, 2.5, -1, 0, '4', null, 999, 1000]), [1, 3, 999]);
  assert.deepEqual(fields.levels('1'), []);
});

test('clever moments are the known ones, each once, in the order they came', () => {
  assert.deepEqual(fields.feats(['shortest', 'nothing', 'own', 'shortest', 7, null, '__proto__']), ['shortest', 'own']);
  assert.deepEqual(fields.feats('own'), []);
});

test('the last thing earned is a part, a set or a clever moment, or nothing', () => {
  for (const [given, expected] of [
    [{ part: 3 }, { part: 3 }], [{ part: 100 }, { part: 100 }], [{ part: 101 }, null], [{ part: 0 }, null], [{ part: 1.5 }, null],
    [{ set: 1 }, null], [{ feat: 'own' }, { feat: 'own' }], [{ feat: '__proto__' }, null], ['own', null], [[], null],
  ]) {
    assert.deepEqual(fields.newest(given, 'part', 10), expected, JSON.stringify(given));
  }
  assert.deepEqual(fields.newest({ set: 2 }, 'set', 8), { set: 2 });
});

test('how well an idea went is a number from 0 to 9, by the name of the idea', () => {
  const help = JSON.parse('{"together":2,"later-idea":1,"order":99,"glow":-1,"on":1.7,"draw":"2","__proto__":3,"Bad Name":4}');
  assert.deepEqual(fields.help(help), { together: 2, 'later-idea': 1, order: 9, glow: 0, on: 1 });
  assert.equal(Object.getPrototypeOf(fields.help(help)), Object.prototype);
  for (const junk of [null, 3, 'together', [1, 2]]) assert.deepEqual(fields.help(junk), {}, String(junk));
});

test('the two helpers that a game’s own fields use', () => {
  assert.deepEqual([isObject({}), isObject([]), isObject(null), isObject('x')], [true, false, false, false]);
  assert.deepEqual([count(3.9, 9), count(-1, 9), count(12, 9), count('3', 9), count(NaN, 9)], [3, 0, 9, 0, 0]);
});
