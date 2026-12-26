/** `createSound()`: nothing before the first tap, quiet when muted or hidden, and gone when closed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createReader } from '../../src/audio/read-aloud.js';
import { speechBus } from '../../src/audio/speech-bus.js';
import { setup } from './fixture.js';

const playing = ({ ctx, win }) => ctx()?.state === 'running' && win.intervals.size === 1;
const settle = () => new Promise((done) => setImmediate(done));

/** A reader whose device voice counts how often it is told to stop. */
function reading() {
  const counts = { cancelled: 0 };
  const synth = { getVoices: () => [{ name: 'Xander', lang: 'nl-NL', localService: true }], speak() {}, cancel: () => { counts.cancelled += 1; } };
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, {
    synth, Utterance: class { constructor(text) { this.text = text; } }, setTimer: () => 1, clearTimer() {},
  });
  reader.speak('Teken een weg.');
  counts.cancelled = 0;
  return counts;
}

test('no audio is created before the first tap', () => {
  const game = setup();
  const { win, audio } = game;
  audio.setMuted(false);
  audio.scene('place');
  audio.sfx('win');
  audio.pipSay('Hallo daar!');
  audio.suspend();
  audio.resume();
  assert.equal(win.contexts.length, 0);
  assert.equal(win.intervals.size, 0);
  audio.unlock();
  audio.unlock();
  assert.equal(win.contexts.length, 1);
  assert.ok(playing(game));
  assert.ok(game.sources().length > 0, 'the first notes are scheduled');
});

test('muted: a tap creates nothing; turning sound on later does', () => {
  const game = setup();
  game.audio.setMuted(true);
  game.audio.unlock();
  game.audio.sfx('button');
  assert.equal(game.win.contexts.length, 0);
  game.audio.setMuted(false);
  assert.ok(playing(game));
});

test('muting stops the music and puts the context to sleep', () => {
  const game = setup();
  const { win, audio } = game;
  audio.unlock();
  audio.setMuted(true);
  assert.equal(win.intervals.size, 0);
  assert.equal(game.added(() => { audio.sfx('win'); audio.pipSay('Hoera!', 'cheer'); }).length, 0);
  win.runTimeouts();
  assert.equal(game.ctx().state, 'suspended');
  audio.setMuted(false);
  assert.ok(playing(game));
});

test('suspended or hidden: quiet, and back afterwards', () => {
  const game = setup();
  const { win, doc, audio } = game;
  audio.unlock();
  audio.suspend();
  assert.equal(game.ctx().state, 'suspended');
  assert.equal(win.intervals.size, 0);
  assert.equal(game.added(() => audio.sfx('tap')).length, 0);
  audio.resume();
  assert.ok(playing(game));
  doc.hidden = true;
  assert.equal(game.added(() => audio.sfx('tap')).length, 0);
});

test('a finger on iOS: the context wakes on the end of a tap, after a phone call too', async () => {
  for (const asleep of ['suspended', 'interrupted']) {
    const game = setup({ state: 'suspended' });
    game.audio.unlock(); // from pointerdown, which iOS does not accept
    const ctx = game.ctx();
    ctx.state = asleep;
    assert.equal(game.added(() => game.audio.sfx('tap')).length, 0);
    ctx.allowResume = true;
    game.win.fire('pointerup');
    await settle();
    assert.equal(ctx.state, 'running', asleep);
    assert.ok(game.added(() => game.audio.sfx('tap')).length > 0);
  }
});

test('the same sound twice at once plays once; another kind of it plays too', () => {
  const game = setup({ music: 0 });
  game.audio.unlock();
  const added = (name, detail) => game.added(() => game.audio.sfx(name, detail)).length;
  assert.ok(added('tap') > 0);
  assert.equal(added('tap'), 0);
  assert.ok(added('knock', { kind: 'wood' }) > 0);
  assert.ok(added('knock', { kind: 'iron' }) > 0);
  assert.equal(added('knock', { kind: 'iron' }), 0);
  assert.equal(added('nope'), 0);
  assert.equal(added('toString'), 0);
});

test('a sound may say how long a second one of it is dropped', () => {
  const game = setup({ music: 0 });
  game.audio.unlock();
  const added = () => game.added(() => game.audio.sfx('hum')).length;
  assert.ok(added() > 0);
  game.ctx().currentTime = 0.5;
  assert.equal(added(), 0);
  game.ctx().currentTime = 0.6;
  assert.ok(added() > 0);
});

test('two of a sound that plays apart start one after the other', () => {
  const game = setup({ music: 0 });
  game.audio.unlock();
  const first = game.added(() => game.audio.sfx('pile'));
  game.ctx().currentTime = 0.06;
  const second = game.added(() => game.audio.sfx('pile'));
  assert.ok(Math.abs(second[0].startTime - first[0].startTime - 0.1) < 1e-9, `${first[0].startTime} ${second[0].startTime}`);
});

test('a sound on a channel cuts off the one before, and so does a sound that says so', () => {
  const game = setup({ music: 0 });
  game.audio.unlock();
  const made = () => game.ctx().nodes.filter((node) => node.kind === 'gain');
  const gainOf = () => {
    const before = made().length;
    game.audio.sfx('wave');
    return made()[before];
  };
  const faded = (gain) => gain.gain.events.some((event) => event.type === 'target' && event.value === 0);
  const first = gainOf();
  assert.ok(!faded(first));
  const second = gainOf();
  assert.ok(faded(first) && !faded(second), 'two in one moment are two');
  game.audio.sfx('undo');
  assert.ok(faded(second));
});

test('Pip chirps, but not while the device voice reads; the music steps back then', () => {
  const game = setup({ music: 1 });
  game.audio.unlock();
  const music = () => game.ctx().nodes.filter((node) => node.kind === 'gain').flatMap((node) => node.gain.events);
  const changes = music().length;
  speechBus.set(true);
  assert.ok(music().length > changes, 'gains move when speech starts');
  assert.equal(game.added(() => game.audio.pipSay('Kijk goed wie eerst gaat.')).length, 0);
  speechBus.set(false);
  assert.ok(game.added(() => { game.audio.pipSay('Kijk goed wie eerst gaat.'); game.win.runTimeouts(); }).length > 0);
});

test('muting and hiding each stop a line that is being read', () => {
  for (const drop of [(audio) => audio.setMuted(true), (audio) => audio.suspend()]) {
    const { audio } = setup();
    audio.unlock();
    const voice = reading();
    drop(audio);
    assert.ok(voice.cancelled > 0);
  }
});

test('an effect can be answered by Pip, who waits until it is done', () => {
  const game = setup({ music: 0 });
  game.audio.unlock();
  const effect = game.added(() => game.audio.sfx('tap')).length;
  game.ctx().currentTime = 2;
  const chirps = game.added(() => game.audio.sfx('tap', { then: { text: 'Geluid aan', mood: 'cheer' } })).slice(effect);
  assert.ok(chirps.length > 0, 'Pip is heard');
  assert.ok(chirps.every((node) => node.startTime > 2.1), `after the effect: ${chirps[0].startTime}`);
});

test('closed: every sound stops, the context closes and nothing brings it back', async () => {
  const game = setup();
  const { win, audio } = game;
  audio.unlock();
  const ctx = game.ctx();
  const voice = reading();
  audio.pipSay('Hallo daar!');
  audio.close();
  audio.close();
  assert.equal(ctx.state, 'closed');
  assert.equal(win.intervals.size, 0);
  assert.equal(win.timeouts.length, 0);
  assert.equal(win.listeners.size, 0);
  assert.ok(voice.cancelled > 0, 'the line being read stops');
  const sources = game.sources().length;
  audio.unlock();
  audio.resume();
  audio.setMuted(false);
  audio.setVolumes({ music: 1 });
  audio.scene('place');
  audio.sfx('win');
  audio.pipSay('Nee.');
  speechBus.set(true);
  speechBus.set(false);
  await settle();
  assert.equal(win.contexts.length, 1);
  assert.equal(win.intervals.size, 0);
  assert.equal(win.timeouts.length, 0);
  assert.equal(game.sources().length, sources);
});

test('closed while the context was still waking: nothing sounds when it wakes', async () => {
  const game = setup({ state: 'suspended' });
  game.audio.unlock();
  const ctx = game.ctx();
  game.audio.sfx('tap', { keep: true });
  ctx.allowResume = true;
  game.win.fire('pointerup');
  game.audio.close();
  const sources = game.sources().length;
  await settle();
  assert.equal(game.sources().length, sources);
  assert.equal(game.win.intervals.size, 0);
});

test('closed before the first tap: it stays quiet', () => {
  const { win, audio } = setup();
  audio.close();
  audio.unlock();
  assert.equal(win.contexts.length, 0);
});
