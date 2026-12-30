/**
 * @file The screens around a level: the start screen with Play, and a level that is on its way, on top of what
 * lies over any game (`around.js`).
 */

import { limitReached } from '../platform/play-time.js';
import { createAround } from './around.js';

/**
 * Takes what `createAround` takes, and what follows. `onSettingsClosed` and `layer` are its own.
 *
 * @param {Omit<Parameters<typeof createAround>[0], 'layer'|'onSettingsClosed'> & {
 *   levels: readonly { id: number, place: any, dots: any }[],
 *   createHome: (callbacks: any) => any,
 *   onPlay: (levelId: number) => void,
 *   prepare?: (levelId: number) => Promise<void>|null,
 *   pass?: (swap: () => void) => unknown,
 *   onMine?: () => void,
 *   onUpdate: () => void,
 *   onSettled?: () => void,
 *   createStage?: (canvas: HTMLCanvasElement) => any,
 *   holdStage?: boolean,
 *   layerStays?: boolean,
 *   homeState?: (save: any) => Record<string, any>,
 * }} deps `createHome` makes the start screen. `prepare` makes a level ready while the screen that asked for it
 *   is still there (null: nothing to wait for); `pass` goes over to it with no hard cut (false: it did not, as
 *   one is on its way). `holdStage`: the start screen's figures wait while a level is made. `layerStays`: a screen
 *   or the back button over a level that is on its way lets it go. `homeState` adds to what the start screen shows.
 */
export function createMenus({
  levels, createHome, onPlay, prepare = () => null, pass = (swap) => swap(), onMine, onUpdate, onSettled,
  createStage, holdStage = false, layerStays = false, homeState, ...deps
}) {
  const { back, reader, state, playing, sfx } = deps;
  /** Counts what was asked for: a level that is still being made ready opens only if nothing came after it. */
  let asked = 0;
  let opening = false;
  let home = null;

  /** A level that is on its way is let go. */
  function stay() {
    asked += 1;
    opening = false;
  }

  /** Another screen, or the device's back button, over a level that is on its way. */
  function layerOverLevel(name, onBack) {
    stay();
    return back.push(name, () => {
      stay();
      onBack();
    });
  }
  const layer = layerStays ? layerOverLevel : back.push;

  const around = createAround({
    ...deps,
    layer,
    onSettingsClosed() {
      if (!playing()) home.refresh();
    },
  });
  const { tired, askAboutCrash } = around;

  /** The child's own, from the map or from the card at the end of the journey. */
  function mine() {
    if (limitReached(state().save)) {
      tired(mine);
      return;
    }
    stay();
    home.close();
    onMine();
  }

  function play(levelId) {
    // A second tap on the way changes nothing.
    if (opening) return;
    if (limitReached(state().save)) {
      tired(() => play(levelId));
      return;
    }
    const open = () => {
      const turn = ++asked;
      opening = true;
      const went = pass(() => {
        if (turn !== asked) return;
        opening = false;
        home.close();
        onPlay(levelId);
      });
      if (went === false) opening = false;
    };
    const wait = prepare(levelId);
    if (!wait) {
      open();
      return;
    }
    opening = true;
    const turn = ++asked;
    wait.then(() => {
      if (turn === asked) open();
    }, (error) => {
      // Play answers the next tap again, and the fault goes where all faults go.
      if (turn === asked) opening = false;
      window.setTimeout(() => { throw error; });
    });
  }

  /** The start screen's figures wait while a level is being made. Some of their steps are long, and one on top of
   *  the level's own held the picture up. The screen keeps the picture it has. */
  function heldStage(canvas) {
    const view = createStage(canvas);
    if (!view) return view;
    const update = view.update.bind(view);
    view.update = (dt) => {
      if (!opening) update(dt);
    };
    return view;
  }

  home = createHome({
    getState() {
      const { save } = state();
      const { solved, feats, newest, muted, soundChosen, quality } = save;
      return {
        quality,
        solved,
        feats,
        newest,
        muted,
        soundChosen,
        updateReady: around.updateReady,
        levels: levels.map(({ id, place, dots }) => ({ id, place, dots })),
        ...homeState?.(save),
      };
    },
    onPlay(levelId) {
      around.noIfUnasked();
      play(levelId);
    },
    ...onMine ? { onMine: mine } : {},
    onSettings: () => around.openSettings('settings'),
    onLanguage: () => around.openSettings('language'),
    onSound: (muted) => state().change({ muted, soundChosen: true }),
    onUpdate,
    // Kept while the sound wakes: this tap is often the one that wakes it.
    onSfx: (name) => sfx(name, { keep: true }),
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    onLayer: layer,
    createStage: createStage && holdStage ? heldStage : createStage,
    onSettled,
  });
  around.mountSettings();

  return {
    /** The start screen, as `createHome` made it: for a picture of a game's own. */
    home,
    moreTime: around.moreTime,
    tired,
    mine,
    /** @param {string} [name] a screen that lies over the start screen, such as `map` */
    showHome(name = 'start') {
      stay();
      home.open('start');
      if (name !== 'start') home.open(name);
      askAboutCrash();
    },
    /** A choice was applied, maybe one that the start screen shows. */
    applied() {
      if (!playing()) home.refresh();
    },
    crashed: around.crashed,
    updateReady() {
      around.newVersion();
      if (!playing()) home.refresh();
    },
  };
}
