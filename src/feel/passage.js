/**
 * @file From one level to the next without a hard cut (GF4, docs/game-feel.md): something
 * comes over the screen, the next level is made behind it, and it goes again. Without a
 * `look` it is a wave in two colours of the game. With one, the game draws its own on a
 * canvas (snow, clouds, a swarm), and this file keeps the timing. While it covers, no
 * finger gets through, so a double tap on "Next" does not start two levels. In calm
 * motion it is a short fade. Its CSS is `passage.css`.
 */

/** Seconds to cover and to leave: the wave, and the fade of calm motion. */
export const WAVE = { cover: 0.28, leave: 0.36 };
export const FADE = { cover: 0.16, leave: 0.25 };

/**
 * A passage that a game draws.
 * @typedef {Object} Look
 * @property {number} cover seconds until the screen is covered
 * @property {number} leave seconds until it is free again
 * @property {string} colour what calm motion fades, and what covers when there is no canvas
 * @property {number} [ratio] most canvas pixels per CSS pixel: 1.5, or 1 for a soft picture
 * @property {(ctx: CanvasRenderingContext2D, width: number, height: number) => (phase: 'in'|'out', seconds: number) => void} scene
 *   gets the canvas in CSS pixels and gives back what draws one moment. At `cover` seconds of 'in' every
 *   pixel has to be covered: the next screen is made behind it.
 */

const CREST = 'M0 12V6Q10 0 20 6T40 6T60 6T80 6T100 6T120 6V12Z';
const TAIL = 'M0 0V6Q10 12 20 6T40 6T60 6T80 6T100 6T120 6V0Z';

/** One sheet of water: a crest above it and a tail below. */
function sheet(/** @type {string} */ name, /** @type {string} */ colour) {
  const edge = (/** @type {string} */ side, /** @type {string} */ shape) => (
    `<svg viewBox="0 0 120 12" preserveAspectRatio="none" class="${side}"><path fill="${colour}" d="${shape}"/></svg>`);
  return `<i class="${name}" style="background:${colour}">${edge('crest', CREST)}${edge('tail', TAIL)}</i>`;
}

/** The canvas of a game's own passage, over the whole of `node`. @param {HTMLElement} node @param {Look} look */
function canvasOf(node, look) {
  const canvas = node.ownerDocument.createElement('canvas');
  node.appendChild(canvas);
  /** @type {((phase: 'in'|'out', seconds: number) => void) | null} */
  let paint = null;

  /** Without a picture the colour covers: a hard cut would show a level half made. */
  const plain = (error) => {
    console.error('The passage is not drawn', error);
    paint = null;
    node.style.background = look.colour;
  };

  return {
    /** Sized to the screen as it is now, with an empty picture. */
    open() {
      const view = node.ownerDocument.defaultView;
      const width = node.clientWidth || view?.innerWidth || 0;
      const height = node.clientHeight || view?.innerHeight || 0;
      const ratio = Math.min(view?.devicePixelRatio || 1, look.ratio ?? 1.5);
      try {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const draw = look.scene(ctx, width, height);
        paint = (phase, seconds) => {
          ctx.clearRect(0, 0, width, height);
          draw(phase, seconds);
        };
        paint('in', 0);
      } catch (error) {
        plain(error);
      }
    },
    draw(/** @type {'in'|'out'} */ phase, /** @type {number} */ seconds) {
      try {
        paint?.(phase, seconds);
      } catch (error) {
        plain(error);
      }
    },
    /** Gives the memory of the picture back: iOS counts every canvas. */
    close() {
      paint = null;
      canvas.width = 0;
      canvas.height = 0;
      node.style.background = '';
    },
  };
}

/**
 * @param {Object} options
 * @param {HTMLElement} [options.parent] the body of the page
 * @param {readonly [string, string]} [options.colours] the wave, and the foam that goes before it
 * @param {Look} [options.look] the game's own passage, in place of the wave
 * @param {() => boolean} [options.calm]
 * @param {(run: () => void, ms: number) => void} [options.later] for tests
 * @param {(run: () => void) => void} [options.frame] for tests
 * @param {() => number} [options.now] in ms, for tests
 */
export function createPassage({
  parent = document.body, colours, look, calm = () => false,
  later = (run, ms) => { window.setTimeout(run, ms); }, frame = (run) => { window.requestAnimationFrame(run); },
  now = () => performance.now(),
}) {
  const node = parent.ownerDocument.createElement('div');
  node.className = 'pip-wave';
  node.setAttribute('aria-hidden', 'true');
  if (!look) {
    const [wave, foam] = /** @type {readonly [string, string]} */ (colours);
    node.innerHTML = sheet('foam', foam) + sheet('body', wave);
  }
  parent.appendChild(node);
  const picture = look ? canvasOf(node, look) : null;
  let covering = false;
  /** Counts up with every start and drop, so that what was on its way knows that it is over. */
  let run = 0;

  const rest = picture ? 'pip-wave has-look' : 'pip-wave';
  node.className = rest;

  const clear = () => {
    covering = false;
    node.className = rest;
    picture?.close();
  };

  /** Draws the game's own picture frame by frame, until its time is up or something else has begun. */
  const play = (/** @type {number} */ mine, /** @type {'in'|'out'} */ phase, /** @type {number} */ seconds) => {
    const began = now();
    let over = false;
    const step = () => {
      if (mine !== run || over) return;
      const passed = Math.min(seconds, (now() - began) / 1000);
      picture?.draw(phase, passed);
      if (passed < seconds) frame(step);
    };
    frame(step);
    return () => { over = true; };
  };

  return {
    /** A passage is on the screen. */
    get busy() { return covering; },
    /**
     * @param {() => void} swap makes the next screen, behind the passage
     * @returns {boolean} false: a passage is on its way already, and this is not done
     */
    go(swap) {
      if (covering) return false;
      covering = true;
      const mine = ++run;
      const still = calm();
      const { cover, leave } = still ? FADE : look ?? WAVE;
      const kind = still ? `${rest} is-calm` : rest;
      node.className = `${kind} is-in`;
      let covered = () => {};
      if (picture && still) node.style.background = /** @type {Look} */ (look).colour;
      else if (picture) {
        picture.open();
        covered = play(mine, 'in', cover);
      }
      later(() => {
        if (mine !== run) return;
        try {
          covered();
          // The last picture covers everything, whatever frame came last.
          if (!still) picture?.draw('in', cover);
          swap();
        } finally {
          // Two frames, so that the first picture behind the wave is a finished one.
          frame(() => frame(() => {
            if (mine !== run) return;
            node.className = `${kind} is-out`;
            if (picture && !still) play(mine, 'out', leave);
            // The foam leaves a fraction after the water, and a last frame has to be seen.
            later(() => { if (mine === run) clear(); }, leave * 1000 + 30);
          }));
        }
      }, cover * 1000);
      return true;
    },
    /** The child went elsewhere: the screen is free and the swap is not done. */
    drop() {
      run += 1;
      clear();
    },
    dispose() {
      run += 1;
      clear();
      node.remove();
    },
  };
}
