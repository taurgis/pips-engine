/**
 * @file From one level to the next without a hard cut (GF4, docs/game-feel.md): a
 * wave in the two colours of the game rises over the screen, the next level is
 * made behind it, and the wave leaves at the top. While it covers, no finger gets
 * through, so a double tap on "Next" does not start two levels. In calm motion it
 * is a short fade. Its look is `passage.css`.
 */

/** Seconds to cover and to leave, with movement and in calm motion. */
export const WAVE = { cover: 0.28, leave: 0.36 };
export const FADE = { cover: 0.16, leave: 0.25 };

const CREST = 'M0 12V6Q10 0 20 6T40 6T60 6T80 6T100 6T120 6V12Z';
const TAIL = 'M0 0V6Q10 12 20 6T40 6T60 6T80 6T100 6T120 6V0Z';

/** One sheet of water: a crest above it and a tail below. */
function sheet(/** @type {string} */ name, /** @type {string} */ colour) {
  const edge = (/** @type {string} */ side, /** @type {string} */ shape) => (
    `<svg viewBox="0 0 120 12" preserveAspectRatio="none" class="${side}"><path fill="${colour}" d="${shape}"/></svg>`);
  return `<i class="${name}" style="background:${colour}">${edge('crest', CREST)}${edge('tail', TAIL)}</i>`;
}

/**
 * @param {Object} options
 * @param {HTMLElement} [options.parent] the body of the page
 * @param {readonly [string, string]} options.colours the wave, and the foam that goes before it
 * @param {() => boolean} [options.calm]
 * @param {(run: () => void, ms: number) => void} [options.later] for tests
 * @param {(run: () => void) => void} [options.frame] for tests
 */
export function createPassage({
  parent = document.body, colours: [wave, foam], calm = () => false,
  later = (run, ms) => { window.setTimeout(run, ms); }, frame = (run) => { window.requestAnimationFrame(run); },
}) {
  const node = parent.ownerDocument.createElement('div');
  node.className = 'pip-wave';
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = sheet('foam', foam) + sheet('body', wave);
  parent.appendChild(node);
  let covering = false;
  /** Counts up with every start and drop, so that what was on its way knows that it is over. */
  let run = 0;

  const clear = () => {
    covering = false;
    node.className = 'pip-wave';
  };

  return {
    /** A wave is on the screen. */
    get busy() { return covering; },
    /**
     * @param {() => void} swap makes the next screen, behind the wave
     * @returns {boolean} false: a wave is on its way already, and this is not done
     */
    go(swap) {
      if (covering) return false;
      covering = true;
      const mine = ++run;
      const still = calm();
      const { cover, leave } = still ? FADE : WAVE;
      const kind = still ? 'pip-wave is-calm' : 'pip-wave';
      node.className = `${kind} is-in`;
      later(() => {
        if (mine !== run) return;
        try {
          swap();
        } finally {
          // Two frames, so that the first picture behind the wave is a finished one.
          frame(() => frame(() => {
            if (mine !== run) return;
            node.className = `${kind} is-out`;
            // The foam leaves a fraction after the water.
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
