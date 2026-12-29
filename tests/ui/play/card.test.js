/** The card after a level and the two lasting rewards, with the differences a game may ask (ui/play/card.js, part-end.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeMessages, registerMessages, setLocale, t } from '../../../src/i18n/index.js';
import { installBrowser } from '../../../testing/fake-browser.js';
import { createCard } from '../../../src/ui/play/card.js';
import { createPartEnd, createWay } from '../../../src/ui/play/part-end.js';
import shared from '../../../src/ui/play/messages.js';

registerMessages('play', mergeMessages(shared, {
  en: { home: 'Home', again: 'Again', map: 'Map', level: 'Level {n}', allDone: 'All done' },
}));

const result = (extra = {}) => ({ rest: null, last: false, other: null, ...extra });
const words = { title: 'Solved', line: 'Well done' };

function open() {
  installBrowser();
  setLocale('en');
  const calls = [];
  const callbacks = {
    canReadAloud: () => false,
    onReadAloud() {},
    onHome: () => calls.push('home'),
    onMap: () => calls.push('map'),
    onNext: () => calls.push('next'),
    onAgain: () => calls.push('again'),
    onOther: () => calls.push('other'),
    onMoreTime: (goOn) => { calls.push('more'); goOn(); },
    showPart: () => () => calls.push('stopped'),
  };
  return { callbacks, calls };
}

const keys = (node) => [...node.walk()].map((child) => child.getAttribute('data-key')).filter(Boolean);
const texts = (node) => [...node.walk()].map((child) => child.textContent).filter(Boolean);
const find = (node, key) => [...node.walk()].find((child) => child.getAttribute('data-key') === key);

test('an ordinary card: Again, Next with the focus and the other level', () => {
  const { callbacks, calls } = open();
  const card = createCard(result({ other: 7 }), words, callbacks);
  assert.deepEqual(keys(card.node), ['again', 'next', 'other']);
  assert.equal(card.primary.getAttribute('data-key'), 'next');
  assert.equal(card.node.className, 'card play-card');
  assert.equal(card.node.getAttribute('aria-label'), 'Solved');
  assert.ok(texts(card.node).includes(t('play.level', { n: 7 })));
  for (const key of keys(card.node)) find(card.node, key).click();
  assert.deepEqual(calls, ['again', 'next', 'other']);
});

test('after the last level the way on is the map, and "all done" is said', () => {
  const { callbacks } = open();
  const card = createCard(result({ last: true, rest: 'break' }), words, callbacks);
  assert.deepEqual(keys(card.node), ['again', 'map']);
  assert.ok(texts(card.node).includes('All done'));
  assert.equal(card.node.className, 'card play-card play-card--break');
});

test('a used-up day: only home and the sum, and after it the card goes on', () => {
  const { callbacks, calls } = open();
  let changed = 0;
  const card = createCard(result({ rest: 'limit' }), words, callbacks, {
    restClass: 'play-card--rest', classOf: () => 'card play-card play-card--rest', onChange: () => { changed += 1; },
  });
  assert.deepEqual(keys(card.node), ['home', 'more-time']);
  assert.ok(!texts(card.node).includes('Solved'));
  find(card.node, 'more-time').click();
  assert.deepEqual(calls, ['more']);
  assert.deepEqual(keys(card.node), ['again', 'next']);
  assert.equal(card.primary.getAttribute('data-key'), 'next');
  assert.equal(card.node.className, 'card play-card');
  assert.equal(card.node.getAttribute('aria-label'), 'Solved');
  assert.equal(changed, 1);
});

test('what a game may do otherwise: keys, placeholders, classes, more ways and when "all done" shows', () => {
  const { callbacks } = open();
  const look = {
    againKey: 'replay', lastKey: 'next', wordClass: '', smallClass: 'play-small', lineClass: 'pip', doneWithRest: false,
    classOf: ({ last }) => (last ? 'card end' : 'card'),
    ends: () => createWay('mine', 'home', 'Mine', () => {}),
  };
  const card = createCard(result({ last: true, rest: 'break' }), words, callbacks, look);
  assert.deepEqual(keys(card.node), ['replay', 'next', 'mine']);
  assert.ok(!texts(card.node).includes('All done'), 'not beside a break');
  assert.equal(card.node.className, 'card end');
  assert.equal(find(card.node, 'replay').className, 'btn play-small');
  assert.equal(find(card.node, 'replay').children[1].getAttribute('class'), null);
  assert.ok(texts(createCard(result({ last: true }), words, callbacks, look).node).includes('All done'));
  const other = createCard(result({ other: 3 }), words, callbacks, { level: (level) => ({ n: level + 1 }) });
  assert.ok(texts(other.node).includes(t('play.level', { n: 4 })));
});

const partLook = {
  card: (got, said) => createCard(got, said, open().callbacks),
  treasure: (feat) => ({ title: 'Treasure', line: `did ${feat}`, picture: document.createElement('svg') }),
  part: (part, end) => ({ title: end ? 'All done' : 'New here', line: `guest ${part}` }),
  ways: () => ({ done: 'Done for now', on: 'On' }),
};

test('a finished part: two ways on, the guest drawn once it is on the page, and stopped when it goes', async () => {
  const { callbacks, calls } = open();
  const card = createPartEnd(result({ earned: { part: 3 } }), words, callbacks, partLook);
  assert.deepEqual(keys(card.node), ['home', 'next']);
  assert.equal(card.primary.getAttribute('data-key'), 'next');
  assert.equal(card.say, 'New here guest 3');
  assert.equal(card.mood, 'wave');
  assert.equal(card.node.className, 'card play-card play-card--part');
  await Promise.resolve();
  card.dispose();
  assert.deepEqual(calls, ['stopped']);
});

test('the last part ends the journey, and a used-up day keeps only the way home until more time', () => {
  const { callbacks } = open();
  const end = createPartEnd(result({ last: true, earned: { part: 19 } }), words, callbacks, { ...partLook, classOf: (last) => (last ? ' end' : '') });
  assert.deepEqual(keys(end.node), ['home', 'map']);
  assert.equal(end.mood, 'cheer');
  assert.equal(end.node.className, 'card play-card play-card--part end');
  const tired = createPartEnd(result({ rest: 'limit', earned: { part: 1 } }), words, callbacks, partLook);
  assert.deepEqual(keys(tired.node), ['home', 'more-time']);
  find(tired.node, 'more-time').click();
  assert.deepEqual(keys(tired.node), ['home', 'next']);
  assert.equal(tired.primary.getAttribute('data-key'), 'next');
});

test('a treasure on the ordinary card, waiting when the day is used up; nothing earned gives no card', () => {
  const { callbacks } = open();
  const card = createPartEnd(result({ earned: { feat: 'quick' } }), words, callbacks, partLook);
  assert.equal(card.say, 'did quick');
  assert.ok(texts(card.node).includes('Treasure'));
  const tired = createPartEnd(result({ rest: 'limit', earned: { feat: 'quick' } }), words, callbacks, partLook);
  assert.equal(tired.say, undefined);
  assert.ok(!texts(tired.node).includes('Treasure'));
  assert.equal(createPartEnd(result({ earned: null }), words, callbacks, partLook), null);
  assert.equal(createPartEnd(result({ earned: { part: 1 } }), words, { ...callbacks, showPart: undefined }, partLook), null);
});
