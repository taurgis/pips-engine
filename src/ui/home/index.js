/**
 * @file The screens before a level: the start screen, the map and, where a game
 * has one, a third screen of its own. The map and that screen lie on the device's
 * back button, which leads to the start screen. Each screen is
 * `{ node, draw(), back?(), close?() }`: `draw` is called once the node is on the
 * page and gives back what to focus.
 */

import { registerMessages, t } from '../../i18n/index.js';
import { isDialogOpen } from '../base/dialog.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import messages from './messages.js';
import { createStageHost } from './stage.js';

registerMessages('home', messages);

/**
 * @param {HTMLElement} root
 * @param {any} callbacks the game's, with `createStage`, `onSettled`, `onLayer` and `onSfx`
 * @param {Object} screens
 * @param {(deps: any) => any} screens.start `{ callbacks, go, stage, from, hasMore }`
 * @param {(deps: any) => any} screens.map `{ callbacks, back }`
 * @param {{ name: string, create: ((deps: any) => any)|null }} screens.more the third screen: its name, which is
 *   also its `data-key` and class, and what makes it, `{ callbacks, back, stage }`
 * @param {boolean} [screens.backSound] Back clicks
 */
export function createHome(root, callbacks, { start, map, more, backSound = true }) {
  const stage = createStageHost(callbacks.createStage, callbacks.onSettled);
  let screen = null;
  /** @type {string|null} */
  let showing = null;
  let leaveLayer = null;

  function clear() {
    screen?.close?.();
    stage.stop();
    screen?.node.remove();
    screen = null;
    showing = null;
  }

  function leave() {
    leaveLayer?.();
    leaveLayer = null;
  }

  function backButton(from) {
    return el('button', {
      class: 'btn home-back', 'data-key': 'back', 'aria-label': t('home.back'),
      // A screen with a page of its own goes back to itself first.
      onClick: () => {
        if (backSound) callbacks.onSfx('button');
        if (!screen.back?.()) open('start', from);
      },
    }, [icon('back', 'home')]);
  }

  /** @param {string} [name] @param {string|null} [from] the screen that was left, whose button gets the focus */
  function open(name = 'start', from = null) {
    // Without the third screen there is only the start screen to show.
    if (name === more.name && !more.create) name = 'start';
    clear();
    // A start screen that is only drawn again keeps what it has.
    if (name !== 'start') stage.leave();
    if (name === 'start') leave();
    else if (!leaveLayer) {
      leaveLayer = callbacks.onLayer(name, () => {
        leaveLayer = null;
        open('start', name);
      });
    }

    if (name === 'map') screen = map({ callbacks, back: backButton(name) });
    else if (name === more.name) screen = more.create({ callbacks, back: backButton(name), stage });
    else screen = start({ callbacks, go: open, hasMore: Boolean(more.create), stage, from });
    root.append(screen.node);
    showing = name;
    const focus = screen.draw();
    // The map has no figures of its own: nothing to wait for.
    if (name === 'map') stage.none();
    // Behind a dialog the focus stays where it is.
    if (!isDialogOpen()) focus.focus({ preventScroll: true });
  }

  return {
    open,
    /**
     * The picture on the card at the end of a part, in the one canvas of these
     * screens. @param {HTMLElement} parent already on the page
     * @param {(view: any) => void} setup @param {string} [quality]
     * @returns {() => void} takes it away
     */
    picture(parent, setup, quality) {
      stage.mount(parent, setup, { quality });
      return () => {
        stage.stop();
        stage.rest();
      };
    },
    /** Draw again, after a choice or a new save. Where the child is on the other screens stays. */
    refresh() {
      if (showing === 'start') open('start');
    },
    close() {
      leave();
      clear();
      stage.leave();
      stage.rest();
    },
  };
}
