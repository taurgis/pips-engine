/**
 * @file What lies over any game: the cards, more play time behind the sum, opening the settings, the question
 * after a crash, the word that nothing can be saved, "tired", a copy kept and put back, starting again and a new version. It knows nothing of a start
 * screen: `menus.js` lays that on top, and a game with a screen of its own uses this alone.
 */

import { fileDay } from '../platform/play-log.js';
import { limitReached } from '../platform/play-time.js';
import { openLayer } from '../ui/base/layer.js';

/**
 * @param {Object} deps
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back
 * @param {{ speak(text: string): void, canSpeak(): boolean, hasVoice(): boolean,
 *   onVoices(listener: () => void): void }} deps.reader
 * @param {{ way(): any, offlineReady(): any, ask(): any, onChange(listener: () => void): any }} deps.install
 * @param {() => { readonly save: any, change(patch: any): void, keep(patch: any): void, store(): void,
 *   replace(next: any): void }} deps.state from `createState`; asked each time, so that it may come later
 * @param {() => boolean} deps.playing the game itself is on the screen
 * @param {(name: any, detail?: any) => void} deps.sfx
 * @param {(callbacks: any) => any} deps.createPrompts the cards
 * @param {(callbacks: any) => any} deps.createSettings the settings screen
 * @param {{ more(save: any): any, counts?: string }} deps.limits the play limits, for more time today
 * @param {{ exportSave: any, importSave(text: string): { status: string, save?: any }, resetProgress(save: any): any,
 *   storageWorks: any }} deps.store what the game's `platform/store.js` gives
 * @param {() => boolean} deps.crashAvailable whether this build can report crashes
 * @param {() => string} [deps.privacyPage]
 * @param {() => void} [deps.onSoundOn] answers the sound being switched on
 * @param {() => void} [deps.onForget] before progress is reset or restored
 * @param {() => void} [deps.onForgotten] after it
 * @param {(kind: string, onBack: () => void) => () => void} [deps.layer] puts the settings on the back button
 * @param {() => void} [deps.onOpenSettings]
 * @param {() => void} [deps.onSettingsClosed]
 * @param {Record<string, any>} [deps.more] callbacks of the settings that a game gives another way, or has on top
 */
export function createAround({
  back, reader, install, state, playing, sfx, createPrompts, createSettings, limits, store, crashAvailable,
  privacyPage, onSoundOn = () => sfx('button', { keep: true }), onForget = () => {}, onForgotten = () => {},
  layer = back.push, onOpenSettings = () => {}, onSettingsClosed = () => {}, more = {},
}) {
  /** It was said that nothing can be saved: once a visit is enough. */
  let warned = false;
  /** A crash that no grown-up has been asked about yet. */
  let crashed = false;
  let updateReady = false;
  let leaveSettings = () => {};
  /** Made by `mountSettings()`, so that a game says where it comes among its screens. */
  let settings = null;
  const privacy = privacyPage ? { privacyPage } : {};

  const prompts = createPrompts({
    ...privacy,
    onLayer: back.push,
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
  });

  /** A choice from a screen. Switching the sound on is answered at once. */
  function choose(patch) {
    const wasMuted = state().save.muted;
    state().change(patch);
    if (wasMuted && patch.muted === false) onSoundOn();
  }

  /** More play time today, stored at once. */
  function giveExtraTime() {
    state().keep({ ...fileDay(state().save, new Date(), limits.counts), playToday: limits.more(state().save) });
    state().store();
  }

  /** The sum, and then more time. @param {() => void} granted runs after the right answer only */
  function moreTime(granted) {
    prompts.askGrownUp(() => {
      giveExtraTime();
      granted();
    });
  }

  /** Today's time is used up: say so, and a grown-up can add some right there.
   *  @param {() => void} again what was asked for */
  function tired(again) {
    prompts.tired({ onMoreTime: () => moreTime(() => prompts.added({ onPlay: again })) });
  }

  /** Does what was asked, unless today's time is used up. @param {() => void} go */
  function allow(go) {
    if (limitReached(state().save)) tired(() => allow(go));
    else go();
  }

  /**
   * @param {'settings'|'grownups'|'language'} name the grown-ups' corner asks the sum first
   * @param {{ part?: string }} [options] which part of the corner
   */
  function openSettings(name, options) {
    onOpenSettings();
    openLayer(layer, 'settings', (leave) => {
      leaveSettings = leave;
      settings.open(name, options);
      return settings;
    });
  }

  /** Where the browser keeps nothing, the start screen says so. @returns {boolean} it says so now */
  function warnUnsaved() {
    if (warned || playing() || !prompts.unsaved || store.storageWorks()) return false;
    warned = true;
    prompts.unsaved();
    return true;
  }

  /** What there is to say on the start screen: first that nothing is saved, and at a later visit the crash. */
  function askAboutCrash() {
    if (warnUnsaved()) return;
    const { crashReports, crashPromptDismissed } = state().save;
    // Never over an open level: the question waits for the start screen.
    if (!crashed || playing() || crashReports || crashPromptDismissed) return;
    crashed = false;
    prompts.crash({
      // The switch is in the corner, beside what is sent; it stays off until a grown-up turns it on.
      onGrownups: () => openSettings('grownups', { part: 'about' }),
      onNo: () => state().change({ crashPromptDismissed: true }),
    });
  }

  /** Puts the settings screen on the page. Once, before it is opened. */
  function mountSettings() {
    settings = createSettings({
      ...privacy,
      getSave: () => state().save,
      onChange: choose,
      onReset() {
        onForget();
        state().replace(store.resetProgress(state().save));
        onForgotten();
      },
      onExport: store.exportSave,
      onImport(text) {
        const restored = store.importSave(text);
        if (restored.status === 'ok') {
          onForget();
          state().replace(restored.save);
          onForgotten();
        }
        return restored.status;
      },
      storageWorks: store.storageWorks,
      hasVoice: () => reader.hasVoice(),
      onVoices: (listener) => reader.onVoices(listener),
      onSfx: sfx,
      installWay: () => install.way(),
      offlineReady: () => install.offlineReady(),
      onInstall: () => install.ask(),
      onInstallChange: (listener) => install.onChange(listener),
      onExtraTime: giveExtraTime,
      onLayer: back.push,
      crashAvailable,
      onClose() {
        leaveSettings();
        onSettingsClosed();
      },
      ...more,
    });
    return settings;
  }

  return {
    prompts,
    choose,
    giveExtraTime,
    moreTime,
    tired,
    allow,
    mountSettings,
    openSettings,
    warnUnsaved,
    askAboutCrash,
    crashed() {
      crashed = true;
      askAboutCrash();
    },
    /** Playing without answering the question about sound is a no: it comes once. */
    noIfUnasked() {
      if (!state().save.soundChosen) state().change({ muted: true, soundChosen: true });
    },
    /** A new version of the game is there. */
    newVersion() {
      updateReady = true;
    },
    get updateReady() { return updateReady; },
  };
}
