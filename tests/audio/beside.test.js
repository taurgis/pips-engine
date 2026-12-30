/** What a game with more to hear hands to `createSound`: its own setting of the music, voices and sounds beside the effects. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { VoiceBudget } from '../../src/audio/music/sequencer.js';
import { speechBus } from '../../src/audio/speech-bus.js';
import { setup, SOUNDS } from './fixture.js';

/** A game with sounds beside the effects that only says what was asked of them. */
function beside(more = {}) {
  const said = [];
  const game = setup({
    ...more,
    beside(ctx, output, budget, seed) {
      const bus = ctx.createGain();
      bus.connect(output);
      said.push({ made: seed, budget });
      return { gain: bus.gain, underSpeech: 0.35, tick: (ahead) => said.push({ tick: ahead }), stop: () => said.push('stop') };
    },
  });
  return { ...game, said, ticks: () => said.filter((call) => call.tick).length };
}

const settle = () => new Promise((done) => setImmediate(done));

test('what sounds beside the effects is made with the context and planned on every beat', () => {
  const game = beside();
  assert.equal(game.said.length, 0, 'nothing before the first tap');
  game.audio.unlock();
  assert.equal(game.said[0].made, 1);
  game.tick();
  game.tick();
  assert.equal(game.ticks(), 2);
});

test('it is stopped while the effects are turned down to nothing, and when the sound is muted or left', () => {
  const game = beside();
  game.audio.unlock();
  game.audio.setVolumes({ sfx: 0 });
  game.tick();
  assert.equal(game.ticks(), 0);
  assert.equal(game.said.at(-1), 'stop');
  game.audio.setVolumes({ sfx: 1 });
  game.tick();
  assert.equal(game.ticks(), 1);
  game.audio.setMuted(true);
  assert.equal(game.said.at(-1), 'stop');
});

test('its own way out steps back while a line is read aloud', () => {
  let out = null;
  const game = setup({
    beside(ctx) {
      out = ctx.createGain().gain;
      return { gain: out, underSpeech: 0.35, tick() {}, stop() {} };
    },
  });
  game.audio.unlock();
  assert.equal(out.value, 1);
  speechBus.set(true);
  assert.equal(out.events.at(-1).value, 0.35);
  speechBus.set(false);
  assert.equal(out.events.at(-1).value, 1);
  game.audio.close();
});

test('a game sets its music itself, again on retune, and nothing before the first tap', async () => {
  const set = [];
  const game = setup({ tune: (music, scene) => { set.push(scene); music.setTheme('menu'); } });
  game.audio.retune();
  game.audio.scene('place');
  assert.deepEqual(set, []);
  game.audio.unlock();
  game.audio.scene('menu');
  game.audio.retune();
  assert.deepEqual(set, ['place', 'menu', 'menu']);
  await settle();
});

test('a game says whether building has to wait, and which effects do not count as movement', () => {
  const asked = [];
  const game = setup({ still: ['tap'], busy: (scene, moving) => { asked.push(moving); return true; } });
  game.audio.unlock();
  game.clock.ms += 5000;
  game.ctx().currentTime += 5;
  game.audio.sfx('tap');
  game.tick();
  assert.equal(asked.at(-1), false, 'a still sound holds nothing up');
  game.audio.sfx('win');
  game.tick();
  assert.equal(asked.at(-1), true);
});

test('with `everyStep` a noise takes a voice too, and finds none when all are taken', () => {
  const noises = { ...SOUNDS, rattle: SOUNDS.pile };
  const budgetOf = (everyStep) => Object.assign(new VoiceBudget(1, 0), { everyStep });
  const heard = (everyStep) => {
    const game = setup({ sounds: noises, createBudget: () => budgetOf(everyStep), music: 0 });
    game.audio.unlock();
    return game.added(() => {
      game.audio.sfx('pile');
      game.audio.sfx('rattle');
    }).length;
  };
  assert.equal(heard(false), 2);
  assert.equal(heard(true), 1);
});
