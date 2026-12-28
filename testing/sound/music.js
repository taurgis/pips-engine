/** The music the rules are tried on: the engine's, unless a game has a composer of its own. */
import { composeBar, stepsPerBar } from '../../src/audio/music/composer.js';
import { phraseAt, phraseOf, ROLES } from '../../src/audio/music/lines.js';
import { MusicEngine } from '../../src/audio/music/engine.js';
import { stepSecondsFor } from '../../src/audio/music/sequencer.js';
import { INSTRUMENTS, noteJob, padApart, renderNote } from '../../src/audio/music/instruments.js';
import { createBank, notesFor, INSTRUMENT_OF, isHard } from '../../src/audio/music/bank.js';
import { express, tensionAt } from '../../src/audio/music/express.js';
import { bodyGain } from '../../src/audio/music/partials.js';
import { createReverb } from '../../src/audio/music/reverb.js';
import { midiToFrequency, mulberry32 } from '../../src/audio/music/theory.js';
import { planLength } from '../../src/audio/effects.js';
import { createReader } from '../../src/audio/read-aloud.js';
import { speechBus } from '../../src/audio/speech-bus.js';

export const MUSIC = {
  composeBar, stepsPerBar, phraseAt, phraseOf, ROLES, MusicEngine, stepSecondsFor,
  INSTRUMENTS, noteJob, padApart, renderNote, createBank, notesFor, INSTRUMENT_OF, isHard,
  express, tensionAt, bodyGain, createReverb, midiToFrequency, mulberry32, planLength, createReader, speechBus,
};

/** How a game turns volumes down: `setMix` where it has one, else `setVolumes`. */
export const volumes = (audio, mix) => (audio.setMix ?? audio.setVolumes).call(audio, mix);
