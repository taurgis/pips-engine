/**
 * @file A pace a slow device can keep (IM4). Where the screen's own pace is out of
 * reach, 30 even pictures a second at full sharpness look calmer than an uneven 37,
 * so that comes first: a picture is never made softer for the sake of 60. Only a
 * device that cannot keep 30 either gets softer, and only after that loses its
 * shadows. No DOM and no Three.js, so tests can call it.
 */

/** Ms from one picture to the next at a steady 30. */
export const STEADY_MS = 1000 / 30;
/** A screen faster than 60 is not followed: every picture costs battery. */
export const FULL_MS = 1000 / 60;
/** Factors on the pixels of the screen, from sharp to soft. */
export const SHARPNESS = Object.freeze([1, 0.89, 0.79, 0.63]);
/**
 * The slowest pictures of a window are left out of its mean: a single hitch (rubbish
 * being collected, a new shape going to the graphics chip) says nothing about the pace.
 */
const HITCHES = 0.05;
/** A picture holds 30 while the mean stays under this. */
const STEADY_LIMIT_MS = 36;
/** The paces a screen can have. */
const SCREENS = [144, 120, 90, 60, 50, 30].map((hz) => 1000 / hz);

/** @param {number} ms */
const nearest = (ms) => SCREENS.reduce((best, one) => (Math.abs(one - ms) < Math.abs(best - ms) ? one : best));

/**
 * Judges two seconds of moving pictures at a time.
 *
 * @param {{ steady?: boolean, window?: number, goodRun?: number, shed?: () => boolean }} [options]
 *   `steady`: at 30 from the first picture on. `shed` is asked first when pictures are
 *   slow: true if it gave up something that was on top (LK6), and then nothing else changes
 */
export function createSteady({ steady: atOnce = false, window = 2000, goodRun = 4, shed = () => false } = {}) {
  /** @type {number[]} */
  let times = [];
  let total = 0;
  /** @type {number|null} */
  let previous = null;
  let settling = 0; // lively pictures that are not measured
  let screen = FULL_MS;
  let measured = false;
  let steady = atOnce;
  let step = 0;
  let good = 0;
  let climbed = false; // the last step was up, and is on trial
  let closed = false; // a step up failed: no more of them

  /** What the pictures are held to. */
  const aim = () => (steady ? STEADY_MS : Math.max(screen, FULL_MS));

  function clear() {
    times = [];
    total = 0;
    previous = null;
  }

  /** @returns {'softer'|'steady'|'drop'|'back'|null} what a window of pictures asks for */
  function judge() {
    const sorted = [...times].sort((a, b) => a - b);
    const kept = sorted.slice(0, sorted.length - Math.max(2, Math.floor(sorted.length * HITCHES)));
    const mean = kept.reduce((sum, ms) => sum + ms, 0) / kept.length;
    // Only pictures that nothing holds back tell the screen's own pace.
    if (!steady) {
      const quick = sorted[Math.floor(sorted.length / 10)];
      const pace = nearest(quick);
      screen = measured ? Math.min(screen, pace) : pace;
      measured = true;
    }
    times = [];
    total = 0;
    const beat = aim();
    const slow = mean > (beat > FULL_MS + 8 ? STEADY_LIMIT_MS : beat * 1.1);
    if (!slow) {
      good += 1;
      climbed = false;
      return null;
    }
    good = 0;
    if (climbed) {
      climbed = false;
      closed = true;
      return 'back';
    }
    if (shed()) return 'softer';
    if (beat > FULL_MS + 8) {
      if (step >= SHARPNESS.length - 1) return 'drop';
      step += 1;
      return 'softer';
    }
    steady = true;
    step = 0;
    return 'steady';
  }

  return {
    /** True once this device draws at 30: it is not tried at 60 again in this visit. */
    get steady() { return steady; },
    /** Ms between two moving pictures; 0: every frame of the screen. */
    get beat() {
      if (steady) return STEADY_MS;
      return screen < FULL_MS - 2 ? FULL_MS : 0;
    },
    get sharpness() { return SHARPNESS[step]; },
    /** Enough good windows in a row for one step up, and none has failed yet. */
    get earned() { return !closed && good >= goodRun; },
    /** True while the screen has 60 to give and nothing has been held back. */
    get full() { return !steady && screen <= FULL_MS + 2; },
    /**
     * A picture was drawn.
     * @param {number} now ms @param {boolean} lively
     * @returns {'softer'|'steady'|'drop'|'back'|null}
     */
    frame(now, lively) {
      if (lively && settling > 0) {
        settling -= 1;
        previous = null;
        return null;
      }
      const before = previous;
      previous = lively ? now : null;
      if (!lively || before === null) return null;
      const ms = now - before;
      if (!(ms > 0) || ms > 250) return null; // a pause or a hidden page says nothing
      times.push(ms);
      total += ms;
      return total >= window ? judge() : null;
    },
    /** A step up: sharper by one, or `false` when it is as sharp as it gets. */
    sharper() {
      if (step === 0) return false;
      step -= 1;
      return true;
    },
    /** As soft as it was before the last step up. */
    softer() {
      step = Math.min(SHARPNESS.length - 1, step + 1);
    },
    /** The quality went up: it is on trial, and the count starts anew. */
    trial() {
      clear();
      good = 0;
      climbed = true;
    },
    /** A level loads or programs are built: the next two pictures say nothing. */
    pause() {
      previous = null;
      settling = 2;
    },
    /** Another quality was chosen: what was seen of the last one does not count. */
    reset() {
      clear();
      good = 0;
      climbed = false;
    },
  };
}
