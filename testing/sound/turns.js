/** Taking turns: Pip waits for the effect that tells something. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeWindow } from '../fake-audio.js';
import { MUSIC, volumes } from './music.js';

/** The game's audio with the music at 0, so that every new source is an effect or Pip. */
export function turnsSetup(createAudio) {
  const win = fakeWindow();
  const audio = createAudio({ window: win, document: { hidden: false }, seed: 1 });
  volumes(audio, { music: 0 });
  audio.unlock();
  const ctx = win.contexts[0];
  const sources = () => ctx.nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise');
  /** The sources that `action` adds. */
  const added = (action) => {
    const before = sources().length;
    action();
    return sources().slice(before);
  };
  /** Move the audio clock on and let the timers that wait run. */
  const at = (time) => added(() => {
    ctx.currentTime = time;
    win.runTimeouts();
  });
  return { win, audio, ctx, added, at };
}

/**
 * `turnRules({ createAudio, effectPlan, themes, effects, lines })` makes the tests of who speaks when.
 *
 * `effects`: the sounds Pip never talks over (empty for a game with a rule of its own). `lines`:
 * `{ short, long, read }`, what Pip says, a longer line and a line that is read aloud. `after`: the
 * sound that is still going when something drops the waiting line. `drops`: more that drops it.
 * `quiet`: a call of `audio.sfx` that tells nothing. `music`: what differs from the engine's.
 */
export function turnRules({ createAudio, effectPlan = null, themes = null, effects = [], lines, after = 'solved', drops: more = {}, quiet, music = {} }) {
  const { planLength, mulberry32, createReader } = { ...MUSIC, ...music };
  const setup = () => turnsSetup(createAudio);
  const start = (nodes) => Math.min(...nodes.map((node) => node.startTime));

  for (const effect of effects) {
    test(`Pip never talks over ${effect}, whichever comes first in the code`, () => {
      const length = planLength(effectPlan(effect, themes.menu, mulberry32(1)));
      for (const lineFirst of [true, false]) {
        const { audio, added, at } = setup();
        const say = () => audio.pipSay(lines.short, 'oops');
        let heard = [];
        const tell = () => { heard = added(() => audio.sfx(effect)); };
        if (lineFirst) say();
        tell();
        if (!lineFirst) say();
        const over = start(heard) + length;
        assert.ok(over < 2.5, `${effect} is short enough to be waited for: ${over}`);
        assert.equal(at(0.06).length, 0, 'the effect is still going');
        assert.equal(at(over - 0.1).length, 0, 'and still going');
        const chirps = at(over + 0.05);
        assert.ok(chirps.length > 0, 'Pip is heard');
        assert.ok(chirps.every((node) => node.startTime >= over));
      }
    });
  }

  test('without an effect Pip is heard after a moment', () => {
    const { audio, at } = setup();
    audio.pipSay(lines.short);
    assert.ok(at(0.06).length > 0);
  });

  test('the last of two lines wins', () => {
    const one = setup();
    one.audio.pipSay(lines.short);
    const line = one.at(0.06).length;
    const { audio, at } = setup();
    audio.pipSay(lines.long);
    audio.pipSay(lines.short);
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
      ...more,
      button: (audio) => audio.sfx('button', { keep: true }),
      home: (audio) => audio.scene('menu'),
      mute: (audio) => audio.setMuted(true),
      hidden: (audio) => audio.suspend(),
      reading: () => reader.speak(lines.read),
    };
    for (const [name, drop] of Object.entries(drops)) {
      const { audio, at } = setup();
      audio.sfx(after);
      audio.pipSay(lines.short);
      drop(audio);
      reader.stop();
      audio.setMuted(false);
      audio.resume();
      // Let every timer run, long after the line's turn: nothing may sound any more.
      const later = [...at(2), ...at(5)];
      assert.equal(later.length, 0, name);
    }
  });

  test('a sound that does not tell anything does not hold Pip up', () => {
    const { audio, at } = setup();
    audio.sfx(...quiet);
    audio.pipSay(lines.short);
    assert.ok(at(0.06).length > 0);
  });
}
