/** Pip's chirps and the device voice. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { planPipLine, pipMoodFor, PipVoiceGate, playPipPlan, MAX_SYLLABLES, MIN_GAP_S, contourSemitones } from '../../src/audio/pip-voice.js';
import { createReader, pickVoice, watchdogDelayMs, READ_RATE } from '../../src/audio/read-aloud.js';
import { speechBus } from '../../src/audio/speech-bus.js';
import { FakeContext } from '../../testing/fake-audio.js';

test('the contour: a question rises, a cheer bounces, a statement falls', () => {
  assert.ok(contourSemitones('ask', 1) > contourSemitones('ask', 0.5) + 5);
  assert.ok(contourSemitones('calm', 1) < contourSemitones('calm', 0));
  const bounce = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((p) => contourSemitones('cheer', p));
  assert.ok(Math.max(...bounce) > bounce[0] + 1);
});

test('the same line always sounds the same, and its length follows the text', () => {
  assert.deepEqual(planPipLine('Kijk goed.', 'talk'), planPipLine('Kijk goed.', 'talk'));
  assert.ok(planPipLine('Twee lichtjes nu, kijk maar goed.').duration > planPipLine('Kijk.').duration);
  assert.equal(planPipLine('la '.repeat(60)).syllables.length, MAX_SYLLABLES);
  for (const line of ['مرحبا بك', 'こんにちは', '你好', 'नमस्ते']) assert.ok(planPipLine(line).syllables.length >= 1, line);
});

test("the game's moods: talk and point follow the punctuation", () => {
  assert.equal(pipMoodFor('Kom je?', 'talk'), 'ask');
  assert.equal(pipMoodFor('هل تأتي؟', 'point'), 'ask');
  assert.equal(pipMoodFor('やった！', 'talk'), 'cheer');
  assert.equal(pipMoodFor('Hier.', 'cheer'), 'cheer');
  const mean = (mood) => {
    const { syllables } = planPipLine('Oeps, de egel is wakker.', mood);
    return syllables.reduce((sum, s) => sum + s.freq, 0) / syllables.length;
  };
  assert.ok(mean('oops') < mean('cheer'));
  assert.ok(mean('tired') < mean('talk'));
  assert.ok(planPipLine('Pip is moe.', 'tired').duration > planPipLine('Pip is moe.', 'talk').duration);
});

test('the chirps are soft and Pip never talks over itself', () => {
  for (const mood of ['talk', 'cheer', 'oops', 'tired']) {
    const ctx = new FakeContext();
    playPipPlan(ctx, ctx.destination, planPipLine('Eén tik, drie lichtjes?', mood), 0);
    const heard = ctx.measure();
    assert.ok(heard.peak > 0.02 && heard.peak < 0.45, `${mood}: ${heard.peak}`);
    assert.ok(heard.seconds < 3);
  }
  const gate = new PipVoiceGate();
  const first = gate.request('Hallo daar!', 'talk', 0);
  assert.ok(first);
  assert.equal(gate.request('Nog een!', 'talk', first.duration), null);
  assert.ok(gate.request('Nog een!', 'talk', first.duration + MIN_GAP_S));
  assert.equal(gate.request('', 'talk', 99), null);
});

test('voices: the right language, only on the device', () => {
  const voices = [
    { name: 'Daniel', lang: 'en-GB', localService: true },
    { name: 'Online', lang: 'nl-BE', localService: false },
    { name: 'Xander', lang: 'nl_NL', localService: true },
    { name: '', lang: 'nl-BE', localService: true },
    { name: 'Tingting', lang: 'zh-CN', localService: true },
  ];
  assert.equal(pickVoice(voices, 'nl').name, 'Xander');
  assert.equal(pickVoice(voices, 'zh-Hans').name, 'Tingting');
  assert.equal(pickVoice(voices, 'ko'), null);
  assert.equal(pickVoice([{ name: 'Online', lang: 'nl-BE', localService: false }], 'nl'), null);
  assert.ok(watchdogDelayMs('abc', READ_RATE) > 5000);
  assert.ok(watchdogDelayMs('abc', 0) > 5000);
});

function fakeSpeech(voices) {
  const synth = {
    spoken: [],
    voices,
    getVoices: () => synth.voices,
    speak: (utterance) => synth.spoken.push(utterance),
    cancel() {},
    addEventListener(type, fn) { synth.changed = fn; },
  };
  const timers = [];
  const env = {
    synth,
    Utterance: class { constructor(text) { this.text = text; } },
    setTimer: (fn) => timers.push(fn),
    clearTimer() {},
  };
  return { synth, timers, env };
}

const xander = { name: 'Xander', lang: 'nl-NL', localService: true };

test('the reader: hidden without a voice, off when turned off, one line at a time', () => {
  const none = createReader({ getLocale: () => 'nl', isEnabled: () => true }, { synth: null, Utterance: null });
  assert.equal(none.canSpeak(), false);
  none.speak('Hallo');

  const { synth, env } = fakeSpeech([xander]);
  let enabled = true;
  let locale = 'nl';
  const reader = createReader({ getLocale: () => locale, isEnabled: () => enabled }, env);
  const heard = [];
  const unsubscribe = speechBus.onChange((speaking) => heard.push(speaking));
  assert.equal(reader.canSpeak(), true);
  reader.speak('  Teken een   weg. ');
  assert.equal(synth.spoken[0].text, 'Teken een weg.');
  assert.equal(synth.spoken[0].rate, READ_RATE);
  synth.spoken[0].onend();
  reader.speak('Nog eens.');
  reader.stop();
  assert.deepEqual(heard, [true, false, true, false]);
  locale = 'ko';
  assert.equal(reader.canSpeak(), false);
  enabled = false;
  locale = 'nl';
  assert.equal(reader.canSpeak(), false);
  reader.speak('Nee.');
  assert.equal(synth.spoken.length, 2);
  unsubscribe();
});

test('the reader says whether it took a line, and how that line went', () => {
  const { synth, timers, env } = fakeSpeech([xander]);
  let enabled = true;
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => enabled }, env);
  const heard = [];
  const hooks = { onEnd: () => heard.push('end'), onUnavailable: () => heard.push('unavailable') };
  assert.equal(reader.speak('Een.', hooks), true);
  synth.spoken[0].onend();
  assert.equal(reader.speak('Twee.', hooks), true);
  reader.stop();
  synth.spoken[1].onend();
  assert.deepEqual(heard, ['end'], 'a stopped line calls nothing');
  enabled = false;
  assert.equal(reader.speak('Drie.', hooks), false);
  enabled = true;
  synth.getVoices = () => [];
  assert.equal(reader.speak('Vier.', hooks), true, 'queued until the voices are there');
  timers.at(-1)();
  assert.deepEqual(heard, ['end', 'unavailable']);
});

const online = { name: 'Online', lang: 'nl-NL', localService: false };

test('an online voice is never used: no button, no speech, the music stays', () => {
  const { synth, env } = fakeSpeech([online]);
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, env);
  const heard = [];
  const unsubscribe = speechBus.onChange((speaking) => heard.push(speaking));
  assert.equal(reader.canSpeak(), false);
  reader.speak('Hallo.');
  assert.equal(synth.spoken.length, 0);
  assert.ok(!heard.includes(true));
  unsubscribe();
});

test('only online voices that load late: the line is never sent, and the music comes back', () => {
  const { synth, timers, env } = fakeSpeech([]);
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, env);
  const heard = [];
  const unsubscribe = speechBus.onChange((speaking) => heard.push(speaking));
  reader.speak('Hallo.');
  synth.voices = [online];
  synth.changed();
  timers[0]();
  assert.deepEqual(synth.spoken.map((u) => u.text), [' ']);
  assert.deepEqual(heard, [true, false]);
  assert.equal(reader.canSpeak(), false);
  unsubscribe();
});

test('voices that load late: speech is unlocked inside the tap, then read', () => {
  const { synth, env } = fakeSpeech([]);
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, env);
  assert.equal(reader.canSpeak(), true);
  reader.speak('Hallo.');
  assert.equal(synth.spoken[0].volume, 0);
  synth.voices = [xander];
  synth.changed();
  assert.equal(synth.spoken[1].text, 'Hallo.');
  reader.stop();
});

test('with the sound off nothing is read, and the reader says that this is why', () => {
  const { synth, env } = fakeSpeech([xander]);
  let muted = true;
  let enabled = true;
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => enabled, isMuted: () => muted }, env);
  assert.equal(reader.canSpeak(), false);
  assert.equal(reader.silenced(), true);
  assert.equal(reader.hasVoice(), true);
  reader.speak('Hallo.');
  assert.equal(synth.spoken.length, 0);
  enabled = false;
  assert.equal(reader.silenced(), false, 'the switch for reading is off anyway');
  enabled = true;
  muted = false;
  assert.equal(reader.canSpeak(), true);
  assert.equal(reader.silenced(), false);
});

test('with the sound off, voices that load late are not even woken', () => {
  const { synth, env } = fakeSpeech([]);
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true, isMuted: () => true }, env);
  reader.speak('Hallo.');
  assert.equal(synth.spoken.length, 0, 'not the silent line either');
});

test('a game may bring a voice of its own, for a place without speechSynthesis', () => {
  const said = [];
  const lines = {
    canSpeak: () => true,
    speak: (text, locale) => said.push(`${locale} ${text}`) > 0,
    cancel: () => said.push('cancel'),
    voiceListeners: new Set(),
  };
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, { lines });
  assert.equal(reader.canSpeak(), true);
  reader.speak('Hallo.');
  assert.deepEqual(said, ['nl Hallo.']);
  reader.close();
});

test('a closed reader stops its line, reads nothing more and lets go of the voices', () => {
  const { synth, env } = fakeSpeech([xander]);
  const removed = [];
  synth.removeEventListener = (type) => removed.push(type);
  let cancelled = 0;
  synth.cancel = () => { cancelled += 1; };
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, env);
  const heard = [];
  const unsubscribe = speechBus.onChange((speaking) => heard.push(speaking));
  reader.speak('Hallo.');
  cancelled = 0;
  reader.close();
  reader.close();
  assert.ok(cancelled > 0);
  assert.deepEqual(heard, [true, false]);
  assert.deepEqual(removed, ['voiceschanged']);
  reader.speak('Nee.');
  assert.equal(synth.spoken.length, 1);
  cancelled = 0;
  speechBus.stop();
  assert.equal(cancelled, 0, 'and the sound no longer asks it to stop');
  unsubscribe();
});

test('a device that keeps listing no voices has none: the button goes, until a voice is listed', () => {
  const { synth, timers, env } = fakeSpeech([]);
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, env);
  let told = 0;
  reader.onVoices(() => { told += 1; });
  assert.equal(reader.canSpeak(), true, 'the list may still be filling');
  assert.equal(reader.canSpeak(), true);
  assert.equal(timers.length, 1, 'one wait');
  timers[0]();
  assert.deepEqual([reader.canSpeak(), reader.hasVoice(), told], [false, false, 1]);
  synth.voices = [xander];
  synth.changed();
  assert.deepEqual([reader.canSpeak(), told], [true, 2]);
});

test('a line that waited for voices in vain takes the button away at once', () => {
  const { timers, env } = fakeSpeech([]);
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, env);
  let told = 0;
  reader.onVoices(() => { told += 1; });
  reader.speak('Hallo.');
  timers[0]();
  assert.deepEqual([reader.canSpeak(), told], [false, 1]);
});
