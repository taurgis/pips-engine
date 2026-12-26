/** Taking turns: Pip waits for the effect that tells something. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createReader } from '../../src/audio/read-aloud.js';
import { createEffects, planLength } from '../../src/audio/effects.js';
import { mulberry32 } from '../../src/audio/music/theory.js';
import { setup, SOUNDS, THEMES } from './fixture.js';

const LINE = 'Daar ligt iets voor.';
const { effectPlan } = createEffects(SOUNDS);

/** Music at 0, so that every new source is an effect or Pip. */
function quiet() {
  const game = setup({ music: 0 });
  game.audio.unlock();
  /** Move the audio clock on and let the timers that wait run. */
  const at = (time) => game.added(() => {
    game.ctx().currentTime = time;
    game.win.runTimeouts();
  });
  return { ...game, at };
}

const start = (nodes) => Math.min(...nodes.map((node) => node.startTime));

test('Pip never talks over an effect that tells something, whichever comes first in the code', () => {
  for (const lineFirst of [true, false]) {
    const { audio, added, at } = quiet();
    const say = () => audio.pipSay(LINE, 'oops');
    if (lineFirst) say();
    const heard = added(() => audio.sfx('win'));
    if (!lineFirst) say();
    const over = start(heard) + planLength(effectPlan('win', THEMES.menu, mulberry32(1)));
    assert.equal(at(0.06).length, 0, 'the effect is still going');
    assert.equal(at(over - 0.1).length, 0, 'and still going');
    const chirps = at(over + 0.05);
    assert.ok(chirps.length > 0, 'Pip is heard');
    assert.ok(chirps.every((node) => node.startTime >= over));
  }
});

test('without an effect, or after one that tells nothing, Pip is heard after a moment', () => {
  const alone = quiet();
  alone.audio.pipSay(LINE);
  assert.ok(alone.at(0.06).length > 0);
  const after = quiet();
  after.audio.sfx('knock', { kind: 'iron' });
  after.audio.pipSay(LINE);
  assert.ok(after.at(0.06).length > 0);
});

test('the last of two lines wins', () => {
  const one = quiet();
  one.audio.pipSay(LINE);
  const line = one.at(0.06).length;
  const { audio, at } = quiet();
  audio.pipSay('Hallo daar, kijk eens goed wie er eerst mag!');
  audio.pipSay(LINE);
  assert.equal(at(0.06).length, line);
  assert.equal(at(3).length, 0);
});

test('Step back, a button, a new screen, muting, hiding and reading aloud each drop the waiting line', () => {
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, {
    synth: { getVoices: () => [{ name: 'Xander', lang: 'nl-NL', localService: true }], speak() {}, cancel() {} },
    Utterance: class {},
    setTimer: () => 1,
    clearTimer() {},
  });
  const drops = {
    undo: (audio) => audio.sfx('undo'),
    button: (audio) => audio.sfx('button', { keep: true }),
    home: (audio) => audio.scene('menu'),
    mute: (audio) => audio.setMuted(true),
    hidden: (audio) => audio.suspend(),
    reading: () => reader.speak('Teken een weg.'),
  };
  for (const [name, drop] of Object.entries(drops)) {
    const { audio, at } = quiet();
    audio.sfx('win');
    audio.pipSay(LINE);
    drop(audio);
    reader.stop();
    audio.setMuted(false);
    audio.resume();
    // Let every timer run, long after the line's turn: nothing may sound any more.
    const later = [...at(2), ...at(5)];
    assert.equal(later.length, 0, name);
  }
});

test('a game says which of its sounds end what Pip was about to say', () => {
  const { audio, win, added } = setup({ music: 0, hushes: ['knock'] });
  audio.unlock();
  audio.pipSay(LINE);
  audio.sfx('button');
  audio.sfx('knock', { kind: 'iron' });
  assert.equal(added(() => win.runTimeouts()).length, 0);
});

test('an effect with a lead waits for it', () => {
  const { audio, added } = quiet();
  const tap = added(() => audio.sfx('tap'));
  const win = added(() => audio.sfx('win'));
  assert.ok(start(win) - start(tap) >= 0.3);
});
