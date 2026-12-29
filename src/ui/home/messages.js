/**
 * @file The words of a start screen and a map that are the same in the games. A
 * game lays its own over them with `mergeMessages`. Dutch and English are here,
 * the other languages in the files beside this one.
 */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    play: 'Spelen',
    level: 'Level {number}',
    map: 'Kaart',
    back: 'Terug',
    soundOn: 'Geluid aan',
    askSound: 'Geluid aan?',
    language: 'Taal',
    settings: 'Instellingen',
    readAloud: 'Lees voor',
    levels: 'Level {from} tot en met {to}',
    levelDone: 'Level {number}, klaar',
  },
  en: {
    play: 'Play',
    level: 'Level {number}',
    map: 'Map',
    back: 'Back',
    soundOn: 'Sound on',
    askSound: 'Sound on?',
    language: 'Language',
    settings: 'Settings',
    readAloud: 'Read to me',
    levels: 'Levels {from} to {to}',
    levelDone: 'Level {number}, done',
  },
  ...west,
  ...middle,
  ...asia,
};
