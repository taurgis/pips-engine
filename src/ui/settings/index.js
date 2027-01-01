/**
 * @file Settings, the language picker and the grown-ups corner, in one dialog.
 *
 * The grown-ups corner and its pages are behind the sum in words
 * (`ui/base/gate.js`). The pass lasts only while the corner is open and is never
 * stored. Each page inside the dialog is a layer on the device's back button.
 *
 * Until the game passes the callbacks, nothing opens.
 */

import { registerMessages, t } from '../../i18n/index.js';
import { createFullscreen } from '../../platform/fullscreen.js';
import { openDialog } from '../base/dialog.js';
import { el } from '../base/dom.js';
import { openGate } from '../base/gate.js';
import { icon } from '../base/icons.js';
import { openLayer } from '../base/layer.js';
import { watchMore } from '../base/more-below.js';
import { childView } from './child.js';
import { detailTitle } from './corner-progress.js';
import { grownupsView, partsOf } from './grownups.js';
import { languageView } from './language.js';
import messages from './messages.js';
import { PAGES } from './pages.js';
import { button } from './parts.js';
import { volumeView } from './volume.js';

registerMessages('settings', messages);

/** What a child can reach without the sum. */
const OPEN_VIEWS = ['main', 'language', 'volume'];
const TITLES = {
  main: 'settings.title', language: 'settings.language', volume: 'settings.volumeTitle', grownups: 'base.grownups',
};

/**
 * What a game does differently. Around the dialog: a class on its overlay, work
 * that runs while it is open (`opened` returns what stops it), and work after a
 * part of the grown-ups corner was chosen. On its pages: `extraClear`, the game
 * has that setting (its save keeps `extraClear`, and its board obeys it);
 * `switches`, the game's own, after the others on the first page and under
 * accessibility; `qualities` in place of the engine's picture qualities, in the
 * order shown; `breaks`, what a break can be counted to (0 is off); `gameMore`,
 * what else the corner says about the game, under "The game": it is asked with the
 * screen, whose `save` and `change` it may use.
 *
 * @typedef {{
 *   extraClear?: boolean,
 *   switches?: (save: any, change: (patch: Object) => void) => import('./switches.js').Switch[],
 *   qualities?: readonly { id: string, text: string }[],
 *   breaks?: readonly number[],
 *   gameMore?: (screen: { save(): any, change(patch: Object): void }) => HTMLElement[],
 *   counts?: string,
 *   overlayClass?: string,
 *   opened?: (card: HTMLElement, body: HTMLElement) => () => void,
 *   partShown?: (card: HTMLElement, body: HTMLElement) => void,
 * }} SettingsLook
 */

/**
 * What the game does for the settings. `onImport` answers 'ok', 'invalid' or
 * 'storage_failed'; `onLayer` puts a layer on the device's back button.
 * `newerSave` says that a newer version of the game saved here, so that nothing
 * is written: the game that gives it has the word `settings.newerSave`.
 *
 * @typedef {{
 *   getSave: () => any,
 *   onChange: (patch: Object) => void,
 *   onReset: () => void,
 *   onExport: () => string,
 *   onImport: (text: string) => string,
 *   storageWorks: () => boolean,
 *   newerSave?: () => boolean,
 *   hasVoice: () => boolean,
 *   onVoices: (listener: () => void) => void,
 *   onSfx: (name: string) => void,
 *   installWay: () => 'prompt'|'ios'|'browser'|'installed',
 *   offlineReady: () => boolean,
 *   onInstall: () => void,
 *   onInstallChange: (listener: () => void) => void,
 *   crashAvailable: () => boolean,
 *   privacyPage?: () => string,
 *   progress?: () => import('./corner-progress.js').Progress,
 *   onExtraTime: () => void,
 *   onLayer: (kind: string, onBack: () => void) => () => void,
 *   onClose: () => void,
 * }} SettingsCallbacks
 */

/**
 * @param {HTMLElement} [_root] dialogs are mounted on the body
 * @param {SettingsCallbacks} [callbacks]
 * @param {SettingsLook} [look]
 * @returns {{ open(name?: string, options?: { part?: string }): void, close(): void }}
 */
export function createSettings(_root, callbacks, look = {}) {
  if (!callbacks) return { open() {}, close() {} };
  let dialog = null;
  let body = null;
  let gate = null;
  /** The pages above the first one, each with the function that takes it off the back button. */
  let layers = [];
  let unlocked = false;
  /** Message key to show on the grown-ups page after something was done. */
  let note = '';
  /** The part of the grown-ups corner that is open. */
  let part = '';
  /** The tile of "How it is going" whose details are open. */
  let detail = '';
  /** Set while this dialog makes room for the sum, which is not a real close. */
  let stepping = false;
  /** The first page: the settings, or the picker alone for the start screen's globe. */
  let first = 'main';

  const current = () => (layers.length ? layers[layers.length - 1].view : first);

  const fullscreen = createFullscreen();

  const screen = {
    fullscreen,
    extraClear: Boolean(look.extraClear),
    moreSwitches: () => look.switches?.(callbacks.getSave(), screen.change) ?? [],
    qualities: look.qualities,
    breaks: look.breaks,
    gameMore: () => look.gameMore?.(screen) ?? [],
    save: () => callbacks.getSave(),
    change(patch) {
      callbacks.onChange(patch);
      note = '';
      render();
    },
    crashAvailable: () => callbacks.crashAvailable(),
    privacyPage: () => callbacks.privacyPage?.() ?? '',
    exportSave: () => callbacks.onExport(),
    importSave: (text) => callbacks.onImport(text),
    storageWorks: () => callbacks.storageWorks(),
    newerSave: () => callbacks.newerSave?.() ?? false,
    reset: () => callbacks.onReset(),
    extraTime() {
      callbacks.onExtraTime();
      render();
    },
    /** As `change`, for what the page shows by itself already. */
    tune: (patch) => callbacks.onChange(patch),
    sfx: (name) => callbacks.onSfx(name),
    hasVoice: () => callbacks.hasVoice(),
    installWay: () => callbacks.installWay(),
    offlineReady: () => callbacks.offlineReady(),
    install: () => callbacks.onInstall(),
    openVolume: () => enter('volume'),
    openLanguages: () => enter('language'),
    openGrownups: () => {
      part = '';
      throughGate('grownups');
    },
    // What the game says for the page "How it is going"; without it that page is not there.
    progress: callbacks.progress,
    counts: look.counts,
    detail: () => (current() === 'progress' ? detail : ''),
    openDetail(id) {
      detail = id;
      // Back brings the focus to the tile that was tapped.
      enter('progress', `progress-${id}`);
    },
    part: () => part,
    showPart(id, focus = false) {
      if (screen.detail()) up();
      part = id;
      note = '';
      render();
      if (focus) body.querySelector(`[data-key="tab-${id}"]`)?.focus();
      look.partShown?.(dialog.card, body);
    },
    note: () => note,
    openReset: () => throughGate('reset'),
    open: (view) => enter(view),
    up,
    done(key) {
      note = key;
      up();
    },
  };

  function content(view) {
    if (view === 'main') return childView(screen);
    if (view === 'volume') return volumeView(screen);
    if (view === 'language') {
      return languageView((id) => {
        callbacks.onChange({ locale: id, localeChosen: true });
        // Opened from the start screen, a choice goes straight back there.
        if (first === 'language') dialog.close();
        else up();
      });
    }
    if (view === 'grownups' || view === 'progress') return grownupsView(screen);
    return PAGES[view].view(screen);
  }

  /** Draw the page on top again, keeping the focus and the place on it. */
  function render() {
    if (!dialog) return;
    let view = current();
    if (!unlocked && !OPEN_VIEWS.includes(view)) view = 'main';
    const focused = document.activeElement?.getAttribute?.('data-key');
    const title = view === 'progress' ? detailTitle(screen) : t(TITLES[view] ?? PAGES[view].title);
    const corner = view === 'grownups' || view === 'progress';
    dialog.card.setAttribute('aria-label', title);
    dialog.closeButton?.setAttribute('aria-label', t('base.close'));
    const header = el('header', { class: 'settings-head' }, [
      ...(view === first ? [] : [button({
        key: 'back', className: 'btn--small settings-back', 'aria-label': t('settings.back'),
        onClick: up, children: [icon('chevronBack', 'settings')],
      })]),
      el('h2', { text: title }),
    ]);
    body.className = `settings settings--${view}`;
    // The corner keeps one size, so that its parts do not move when another opens.
    dialog.card.className = `modal-card settings-card${corner ? ' settings-card--corner' : ''}`;
    // Only the grown-ups corner zooms, and in some games what is behind the sum (the game's own style sheet
    // and zoom watch read one of these).
    dialog.card.toggleAttribute?.('data-grownup', corner);
    dialog.overlay.setAttribute('data-grownup', String(!OPEN_VIEWS.includes(view)));
    body.replaceChildren(header, ...content(view));
    if (focused) body.querySelector(`[data-key="${focused}"]`)?.focus();
  }

  /** A new page starts at its top. */
  function show() {
    render();
    if (!dialog) return;
    dialog.card.scrollTop = 0;
    // The control that had the focus may be gone.
    if (!body.contains(document.activeElement)) dialog.closeButton?.focus();
  }

  const refocus = (key) => {
    if (key) body?.querySelector(`[data-key="${key}"]`)?.focus();
  };

  /** @param {string} view @param {string} [from] the button to go back to */
  function enter(view, from) {
    const layer = { view, from, leave: null };
    layers.push(layer);
    layer.leave = callbacks.onLayer('settings-page', () => {
      layers = layers.filter((other) => other !== layer);
      note = '';
      show();
      refocus(from);
    });
    show();
  }

  /** Back to the page below, by the game's own button. */
  function up() {
    const layer = layers.pop();
    layer?.leave();
    if (current() === 'main') unlocked = false;
    show();
    refocus(layer?.from);
  }

  function openShell() {
    let unwatch = () => {};
    let unmore = () => {};
    // The switch shows how the screen is, also when the browser's own way out was taken.
    const unfull = fullscreen.onChange(render);
    dialog = openDialog({
      label: t('settings.title'),
      closeLabel: t('base.close'),
      overlayClass: look.overlayClass,
      cardClass: 'settings-card',
      onClose: () => {
        unwatch();
        unmore();
        unfull();
        if (stepping) return;
        dialog = null;
        finish();
      },
    });
    body = el('div', { class: 'settings' });
    dialog.card.append(body);
    render();
    unmore = watchMore(dialog.card, body);
    if (look.opened) unwatch = look.opened(dialog.card, body);
  }

  function finish() {
    for (const layer of layers.splice(0).reverse()) layer.leave();
    unlocked = false;
    note = '';
    callbacks.onClose();
  }

  /**
   * Ask the sum, then open `view`.
   *
   * @param {string} view
   * @param {() => void} [orElse] without the right answer: by default, back to where we were
   */
  function throughGate(view, orElse = openShell) {
    // Two dialogs over each other would both listen to Escape and Tab.
    stepping = true;
    dialog?.close();
    stepping = false;
    dialog = null;

    let passed = false;
    const opened = openLayer(callbacks.onLayer, 'gate', (leave) => openGate({
      onPass() {
        passed = true;
        unlocked = true;
        note = '';
        openShell();
        enter(view);
      },
      onClose() {
        leave();
        if (gate !== opened) return;
        gate = null;
        // `openGate` closes before it reports a pass.
        queueMicrotask(() => {
          if (!passed) orElse();
        });
      },
    }));
    gate = opened;
  }

  // Voices arrive late in some browsers: the switch for reading aloud follows.
  callbacks.onVoices(() => {
    if (current() === 'main' || (current() === 'grownups' && part === 'access')) render();
  });

  // The browser may offer to install, or finish storing the game, while this is open.
  callbacks.onInstallChange(() => {
    if (!dialog || current() !== 'grownups' || part !== 'game') return;
    render();
    // The button that was tapped may be gone.
    if (!dialog.card.contains(document.activeElement)) body.querySelector('[data-key="tab-game"]')?.focus();
  });

  return {
    open(name, options = {}) {
      if (dialog || gate) return;
      first = name === 'language' ? 'language' : 'main';
      part = partsOf(screen).some((other) => other.id === options.part) ? options.part : '';
      // Asked for the corner alone: without the answer nothing is left open.
      if (name === 'grownups') throughGate('grownups', finish);
      else openShell();
    },
    close() {
      if (gate) {
        const open = gate;
        gate = null;
        open.close();
        finish();
        return;
      }
      dialog?.close();
    },
  };
}
