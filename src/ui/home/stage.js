/**
 * @file The one canvas of the screens before a level: Pip on the start screen,
 * and what a game shows on its other screens. It is made once and moves between
 * them, and it is drawn only while one of them is up with nothing over it: every
 * frame while the view says it is lively, 30 times a second otherwise, and only
 * when the picture changed. A fault while drawing ends the canvas and not the
 * game. A picture that the browser takes away and does not give back is said.
 */

import { watchContext } from '../../app/recovery.js';
import { createPace } from '../../look/pace.js';
import { isCalm } from '../base/calm.js';
import { isDialogOpen } from '../base/dialog.js';
import { el } from '../base/dom.js';
import { showNotice } from '../base/notice.js';

/**
 * What a game draws in the canvas. Only `resize`, `update` and `setCalm` are needed.
 *
 * @typedef {{
 *   resize: (room?: object|null, name?: object|null) => void,
 *   update: (dt: number) => void,
 *   setCalm: (calm: boolean) => void,
 *   lively?: boolean, settled?: boolean, lost?: boolean,
 *   setQuality?: (choice: string) => void,
 *   at?: (x: number, y: number) => string|null,
 *   act?: (key?: string) => void,
 *   redraw?: () => void, leave?: () => void, rest?: () => void, release?: () => void,
 * }} HomeView
 *
 * @typedef {Object} Mount where the canvas stands on this screen
 * @property {HTMLElement|null} [room] Pip's part, when `parent` is the whole screen
 * @property {Element|null} [name] where the name stands, for a picture that keeps it dark
 * @property {string} [quality] the chosen picture quality, `'auto'` without it
 * @property {(view: any) => void} [placed] told when the picture was laid out anew or moved
 */

/** As long as `app/recovery.js` waits for the picture to come back. */
const PATIENCE_MS = 4000;

/**
 * @param {(canvas: HTMLCanvasElement) => any} createView
 * @param {() => void} [onSettled] called once, when the figures have all come in
 * @param {Object} [options]
 * @param {boolean} [options.flat] the game has drawings of its own for where it cannot draw, now or any more: the
 *   element that holds the canvas then gets the class `is-flat`, nothing is said about a picture that is gone, and
 *   a page that was hidden is drawn again
 */
export function createStageHost(createView, onSettled, { flat = false } = {}) {
  let canvas = null;
  /** @type {HomeView|null} */
  let view = null;
  let failed = false;
  /** The page was hidden: some browsers come back with an empty canvas. */
  let stale = false;
  let holder = null;
  let frame = 0;
  let size = '';
  /** @type {HTMLElement|null} */
  let room = null;
  /** @type {Element|null} */
  let name = null;
  let placed = null;
  let top = null;
  let told = false;
  /** The browser has taken the picture away, and the words about it, when they are up. */
  let gone = false;
  /** @type {HTMLElement|null} */
  let notice = null;
  const pace = createPace();

  if (flat) {
    document.addEventListener('visibilitychange', () => {
      stale = true;
    });
  }

  /** Nothing more to wait for: whoever held heavy work back may go on. */
  function settle() {
    if (told) return;
    told = true;
    onSettled?.();
  }

  const markFlat = () => {
    if (flat) holder?.classList.toggle('is-flat', !view || Boolean(view.lost));
  };

  /** A fault while drawing: from now on without this canvas, and the fault goes where all faults go. */
  function giveUp(error) {
    failed = true;
    stop();
    view = null;
    markFlat();
    window.setTimeout(() => { throw error; });
  }

  /** A canvas that is off the page, under a level, says nothing: the board speaks for itself there. */
  function say(key, more) {
    notice = canvas.isConnected !== false && !notice ? showNotice(key, more) : notice;
    return /** @type {HTMLElement} */ (notice);
  }

  /** A game with drawings of its own shows those instead. */
  function watch() {
    if (flat) return;
    watchContext(canvas, {
      onLost: () => { gone = true; },
      onRestored: () => {
        gone = false;
        notice?.remove();
        notice = null;
        stale = true;
      },
      notice: say,
    });
  }

  /** Where the name shows on the canvas. */
  function nameBox() {
    if (!name) return null;
    const from = canvas.getBoundingClientRect();
    const { left, top: up, width, height } = name.getBoundingClientRect();
    return { x: left - from.left, y: up - from.top, width, height };
  }

  function fit() {
    // The canvas and the room count from the same corner, that of the screen.
    const own = room && { x: room.offsetLeft, y: room.offsetTop, width: room.offsetWidth, height: room.offsetHeight };
    const title = nameBox();
    const next = `${canvas.clientWidth}x${canvas.clientHeight} ${[own, title].map((box) => box && Object.values(box).map(Math.round))}`;
    const resized = next !== size;
    if (resized) {
      size = next;
      view.resize(own, title);
    }
    if (!placed) return;
    const at = canvas.parentElement?.offsetTop ?? null;
    if (resized || at !== top) placed(view);
    top = at;
  }

  function draw(now) {
    markFlat();
    fit();
    const dt = pace.frame(now, { lively: view.lively });
    if (dt !== null) view.update(dt);
    if (stale) view.redraw?.();
    stale = false;
    if (view.settled) settle();
  }

  function tick(now) {
    frame = window.requestAnimationFrame(tick);
    // A dialog covers it: nothing to draw.
    if (isDialogOpen()) {
      pace.reset(now);
      return;
    }
    try {
      draw(now);
    } catch (error) {
      giveUp(error);
    }
  }

  function create() {
    if (view || failed) return;
    canvas = /** @type {HTMLCanvasElement} */ (el('canvas', { class: 'home-canvas', 'aria-hidden': 'true' }));
    try {
      view = createView(canvas);
      watch();
    } catch (error) {
      // Without a second canvas the screens still work, only without the pictures.
      failed = true;
      console.warn('No pictures on these screens on this device', error);
    }
  }

  function stop() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    canvas?.remove();
    placed = null;
    room = null;
    name = null;
  }

  return {
    /**
     * Put the canvas in `parent` and draw it from now on.
     *
     * @param {HTMLElement} parent already on the page
     * @param {(view: any) => void} setup says what to show
     * @param {Mount} [where]
     * @returns {HTMLCanvasElement | null}
     */
    mount(parent, setup, where = {}) {
      stop();
      holder = parent;
      create();
      markFlat();
      if (!view) {
        settle();
        return null;
      }
      parent.append(canvas);
      // Gone while it was off the page, or since before: that is said here, if it stays so.
      if (gone) window.setTimeout(() => gone && say('base.contextLost'), PATIENCE_MS);
      room = where.room ?? null;
      name = where.name ?? null;
      placed = where.placed ?? null;
      size = '';
      try {
        view.setCalm(isCalm());
        view.setQuality?.(where.quality ?? 'auto');
        setup(view);
        fit();
      } catch (error) {
        giveUp(error);
        return null;
      }
      pace.reset(window.performance.now());
      frame = window.requestAnimationFrame(tick);
      return canvas;
    },
    /** The start screen is left: what its place made is freed. */
    leave: () => view?.leave?.(),
    /** A level is up: the canvas, off the page, gives its buffers back. */
    rest: () => view?.rest?.(),
    /** What the view holds only for these screens is given back. */
    release: () => view?.release?.(),
    /** A screen without pictures is up: nothing will come in here. */
    none: settle,
    /** What is under a finger, as the view counts. @param {number} x @param {number} y */
    at: (x, y) => view?.at?.(x, y) ?? null,
    /** @param {string} [key] a guest or a treasure does something of its own; without it, Pip */
    act: (key) => view?.act?.(key),
    stop,
  };
}
