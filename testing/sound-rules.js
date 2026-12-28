/**
 * The rules for a game's sound. Each function makes the tests; a game calls it in a test file of
 * its own, with its themes, its sounds and its `createAudio`.
 */
export { songRules } from './sound/song.js';
export { instrumentRules } from './sound/instruments.js';
export { turnRules, turnsSetup } from './sound/turns.js';
export { expressRules } from './sound/express.js';
export { stayingAliveRules } from './sound/alive.js';
export { lineFaults } from './sound/lines.js';
