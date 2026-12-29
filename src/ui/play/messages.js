/**
 * @file The words of the screen of a level that are the same in the games. A
 * game lays its own over them with `mergeMessages` and registers the result as
 * `play`. Dutch and English are here, the other languages in the files beside
 * this one.
 */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    home: 'Naar het begin',
    undo: 'Stapje terug',
    readAloud: 'Lees voor',
    soundOn: 'Geluid aan',
    next: 'Volgende',
    tired: 'Pip is moe. Even rusten.',
    restBreak: 'Even rekken en wat water drinken!',
    lastOne: 'Nog deze, dan rusten we.',
  },
  en: {
    home: 'To the start',
    undo: 'Step back',
    readAloud: 'Read to me',
    soundOn: 'Sound on',
    next: 'Next',
    tired: 'Pip is tired. Rest now.',
    restBreak: 'Stretch and drink some water!',
    lastOne: 'This one, then we rest.',
  },
  ...west,
  ...middle,
  ...asia,
};
