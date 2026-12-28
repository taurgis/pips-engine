/**
 * @file The three picture qualities, the first guess for a device, the watch over
 * the frames, and what "auto" does with both: step down when frames are slow, climb
 * at a level load when they stay fast. No DOM and no Three.js, so tests can call it.
 */

import { createSteady } from './steady.js';

/** @typedef {import('./types.js').QualityPreset} QualityPreset */

/** From the lightest to the richest. @type {ReadonlyArray<QualityPreset>} */
export const QUALITY_PRESETS = Object.freeze(['saver', 'balanced', 'high']);

/**
 * `actorInk` is the ink line around figures and Pip, `sceneInk` the one around the scenery,
 * `fill` the cool light from behind, `sharpness` a factor on the pixels of the screen
 * that a step between the qualities may lower (1: as sharp as the preset allows).
 * @typedef {{ pixelRatio: number, maxPixels: number, shadows: boolean, shadowMapSize: number,
 *   actorInk: boolean, sceneInk: boolean, fill: boolean, sharpness: number }} Quality
 */

/** @type {Readonly<Record<QualityPreset, Readonly<Quality>>>} */
export const QUALITY = Object.freeze({
  high: Object.freeze({ pixelRatio: 2, maxPixels: Infinity, shadows: true, shadowMapSize: 2048, actorInk: true, sceneInk: true, fill: true, sharpness: 1 }),
  balanced: Object.freeze({ pixelRatio: 2, maxPixels: 1_200_000, shadows: true, shadowMapSize: 1024, actorInk: true, sceneInk: false, fill: true, sharpness: 1 }),
  saver: Object.freeze({ pixelRatio: 1, maxPixels: 800_000, shadows: false, shadowMapSize: 512, actorInk: false, sceneInk: false, fill: false, sharpness: 1 }),
});

/**
 * The qualities of a game that wants something else of one of them.
 * @param {Partial<Record<QualityPreset, Partial<Quality>>>} [changes]
 * @returns {Readonly<Record<QualityPreset, Readonly<Quality>>>}
 */
export function qualityTable(changes = {}) {
  return Object.freeze({
    high: Object.freeze({ ...QUALITY.high, ...changes.high }),
    balanced: Object.freeze({ ...QUALITY.balanced, ...changes.balanced }),
    saver: Object.freeze({ ...QUALITY.saver, ...changes.saver }),
  });
}

/**
 * An old iPhone or iPad is not asked for more than this many pixels per CSS
 * pixel: nothing shows that it has the time for them.
 */
const OLD_PIXEL_RATIO = 1.5;

/**
 * A device with time to spare may draw Balanced this much sharper (LK6): on an iPad
 * about one and a half times the pixels.
 */
export const CRISP = 1.25;

/** One step lower, or the same when there is none. @param {QualityPreset} preset */
export const lower = (preset) => /** @type {QualityPreset} */ (QUALITY_PRESETS[Math.max(0, QUALITY_PRESETS.indexOf(preset) - 1)]);

/** One step higher, or the same when there is none. @param {QualityPreset} preset */
const higher = (preset) => /** @type {QualityPreset} */ (QUALITY_PRESETS[Math.min(QUALITY_PRESETS.length - 1, QUALITY_PRESETS.indexOf(preset) + 1)]);

/**
 * What the browser tells about the device. `modern` is false where Safari lacks
 * what version 16 added.
 * @typedef {{ userAgent?: string, platform?: string, maxTouchPoints?: number,
 *   cores?: number, memory?: number, maxTextureSize?: number,
 *   screenWidth?: number, screenHeight?: number, modern?: boolean }} Device
 */

/** An iPhone or iPad. iPadOS 13+ calls itself a Mac. @param {Device} device */
function isApple({ userAgent = '', platform = '', maxTouchPoints = 0 }) {
  return /iPhone|iPad|iPod/i.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1);
}

/** iOS or iPadOS major version; 0 elsewhere, and where the browser names none. @param {Device} device */
function iosMajor(device) {
  if (!isApple(device)) return 0;
  const { userAgent = '' } = device;
  const phone = /iPhone|iPad|iPod/i.test(userAgent);
  const match = (phone && /OS (\d+)[_.]\d/.exec(userAgent)) || /Version\/(\d+)/.exec(userAgent);
  return match ? Number(match[1]) : 0;
}

/**
 * An iPhone or iPad still on iOS 15 or older (no longer updated: iPhone 6s and 7,
 * iPad Air 2), or any screen 320 px wide. An installed web app on an iPad may name
 * no version; what the browser can do then tells.
 * @param {Device} device
 */
export function isOld(device) {
  const ios = iosMajor(device);
  const short = Math.min(device.screenWidth || 0, device.screenHeight || 0);
  if (short > 0 && short <= 320) return true;
  return ios ? ios <= 15 : isApple(device) && device.modern === false;
}

/**
 * Where "auto" starts. Phones and tablets start at Balanced, iOS 15-17 above all:
 * those are the oldest devices still around, and Safari tells little else about them.
 * @param {Device} device
 * @returns {QualityPreset}
 */
export function firstQuality(device) {
  const { cores = 8, memory = 8, maxTextureSize = 16384, maxTouchPoints = 0 } = device;
  const ios = iosMajor(device);
  if (ios && ios <= 17) return 'balanced';
  if (cores <= 2 || memory <= 2) return 'saver';
  if (ios || maxTouchPoints > 1 || cores <= 4 || memory <= 4 || maxTextureSize <= 4096) return 'balanced';
  return 'high';
}

/**
 * Screen pixels drawn per CSS pixel. `old` is `isOld` of the device.
 * @param {QualityPreset} preset
 * @param {number} devicePixelRatio
 * @param {number} width CSS pixels
 * @param {number} height CSS pixels
 * @param {boolean} [old]
 * @param {Readonly<Record<QualityPreset, Readonly<Quality>>>} [table] a game's own qualities
 */
export function pixelRatioFor(preset, devicePixelRatio, width, height, old = false, table = QUALITY) {
  const { pixelRatio, maxPixels, sharpness } = table[preset];
  const sharpest = old && preset === 'balanced' ? OLD_PIXEL_RATIO : pixelRatio;
  const wanted = Math.min(devicePixelRatio || 1, sharpest);
  const allowed = Math.sqrt(maxPixels / Math.max(1, width * height));
  return Math.max(0.65, Math.min(wanted, allowed)) * sharpness;
}

/**
 * Judges windows of three seconds of frames. Two below `slowFps` say: step down.
 * The limit is under 30 on purpose, so an iPad in Low Power Mode keeps its look.
 * `goodRun` windows in a row at `goodFps` or more earn a climb. A quality that was
 * climbed to is on trial: it has to stay at `trialFps`.
 */
export function createFrameWatch({
  slowFps = 26, window = 3, patience = 2, goodFps = 57, goodRun = 4, trialFps = 50,
} = {}) {
  let time = 0;
  let frames = 0;
  let slow = 0;
  let good = 0;
  let limit = slowFps;
  /** @type {number|null} */
  let previous = null;
  let settling = 0; // lively pictures that are not measured

  /** @param {number} dt seconds since the previous frame @returns {boolean} step down now */
  function sample(dt) {
    if (!(dt > 0) || dt > 0.25) return false; // a pause or a hidden page says nothing
    time += dt;
    frames += 1;
    if (time < window) return false;
    const fps = frames / time;
    slow = fps < limit ? slow + 1 : 0;
    good = fps >= goodFps ? good + 1 : 0;
    time = 0;
    frames = 0;
    if (slow < patience) return false;
    slow = 0;
    return true;
  }

  function clear() {
    time = 0;
    frames = 0;
    slow = 0;
    good = 0;
  }

  return {
    sample,
    /**
     * A picture was drawn. Pictures at the resting rate are held back on purpose
     * and say nothing about the device, so only the time between two lively ones
     * counts. Short bursts add up to the three seconds.
     * @param {number} now ms @param {boolean} lively
     * @returns {boolean} step down now
     */
    frame(now, lively) {
      if (lively && settling > 0) {
        settling -= 1;
        previous = null;
        return false;
      }
      const before = previous;
      previous = lively ? now : null;
      return lively && before !== null && sample((now - before) / 1000);
    },
    /** A level loads or programs are built: the next two pictures say nothing. */
    pause() {
      previous = null;
      settling = 2;
    },
    /** True after `goodRun` good windows in a row. */
    get earned() { return good >= goodRun; },
    /** The quality went up: count anew, and hold it to the stricter limit. */
    trial() {
      clear();
      limit = trialFps;
    },
    reset() {
      clear();
      limit = slowFps;
      previous = null;
    },
  };
}

/**
 * The quality of one visit. A chosen quality stays. "Auto" starts at a guess,
 * steps down while playing when frames are slow, and climbs one step at a level
 * load after enough fast frames: never on an old device, and never again once it
 * had to step down.
 *
 * With `pace`, "auto" first makes a slow device steady instead (`steady.js`, IM4):
 * 30 even pictures a second at full sharpness, then softer, and only then a lower
 * quality. A step up that fails is not tried again. `'steady'` is at 30 from the
 * start, whatever is chosen.
 *
 * A device with a pace that is not old and holds the screen's own gets one step more,
 * between Balanced and High: Balanced with `CRISP` times the sharpness, where the
 * screen has the pixels for it. It is the first thing given up when pictures get slow,
 * and never goes under what Balanced draws.
 *
 * @param {Device} device
 * @param {string} [choice] a preset; anything else is "auto"
 * @param {Readonly<Record<QualityPreset, Readonly<Quality>>>} [table] a game's own qualities
 * @param {{ pace?: 'auto'|'steady' }} [options]
 */
export function createAutoQuality(device, choice, table = QUALITY, { pace } = {}) {
  const old = isOld(device);
  const ceiling = old ? 'balanced' : 'high';
  const rank = (/** @type {QualityPreset} */ preset) => QUALITY_PRESETS.indexOf(preset);
  const guess = () => {
    const first = firstQuality(device);
    return rank(first) > rank(ceiling) ? ceiling : first;
  };
  const watch = createFrameWatch();
  let crisp = false; // Balanced with more pixels
  let blurred = false; // that did not hold: not again in this visit
  /** What the last picture was sized for. @type {[number, number, number]|null} */
  let screen = null;

  /** Gives the more pixels up, if there are any. */
  function uncrisp() {
    if (!crisp) return false;
    crisp = false;
    blurred = true;
    return true;
  }
  const steady = pace ? createSteady({ steady: pace === 'steady', shed: uncrisp }) : null;
  let automatic = !table[/** @type {QualityPreset} */ (choice)];
  let preset = /** @type {QualityPreset} */ (automatic ? guess() : choice);
  let fell = false;
  /** The last step up, to undo when it does not hold. @type {QualityPreset|'sharper'|'crisp'} */
  let tried = 'sharper';

  /** @param {number} now @param {boolean} lively @returns {'now'|'rest'|false} */
  function paced(now, lively) {
    const found = steady.frame(now, lively);
    if (!found || !automatic) return false;
    if (found === 'drop' && preset !== 'saver') {
      preset = lower(preset);
      fell = true;
      return 'now';
    }
    if (found === 'back') {
      // Undo the step that did not hold: the quality, or one of sharpness.
      if (tried === 'sharper') steady.softer();
      else if (tried === 'crisp') uncrisp();
      else preset = lower(tried);
      return 'rest';
    }
    return found === 'softer' || found === 'steady' ? 'rest' : false;
  }

  /** @param {[number, number, number]} of */
  const plain = (of) => pixelRatioFor(preset, ...of, old, table);

  /** Never more than the screen has, or than the quality allows. @param {[number, number, number]} of */
  function crisper(of) {
    const ratio = plain(of);
    return Math.max(ratio, Math.min(ratio * CRISP, of[0] || 1, table[preset].pixelRatio));
  }

  /** Whether Balanced can be drawn sharper here, and may be. */
  const canCrisp = () => !old && !crisp && !blurred && !fell && preset === 'balanced'
    && steady.full && screen !== null && crisper(screen) > plain(screen);

  /** One step up at a level load: out of saver, then sharper, then crisper, then richer. */
  function climb() {
    if (!steady.earned) return false;
    if (fell && preset === 'saver') {
      preset = tried = 'balanced';
    } else if (steady.sharper()) {
      tried = 'sharper';
    } else if (canCrisp()) {
      crisp = true;
      tried = 'crisp';
    } else if (steady.full && rank(preset) < rank(ceiling)) {
      preset = tried = higher(preset);
    } else return false;
    steady.trial();
    return true;
  }

  return {
    get preset() { return preset; },
    /** Ms between two moving pictures; 0: every frame of the screen. */
    get beat() {
      return steady && (automatic || pace === 'steady') ? steady.beat : 0;
    },
    /** A grown-up's choice, or "auto" again. @param {string} [next] */
    choose(next) {
      automatic = !table[/** @type {QualityPreset} */ (next)];
      preset = /** @type {QualityPreset} */ (automatic ? guess() : next);
      crisp = false;
      watch.reset();
      steady?.reset();
    },
    /**
     * A picture was drawn. @param {number} now @param {boolean} lively
     * @returns {'now'|'rest'|false} the quality changed: take it on now, or at a picture
     *   at rest, where nobody sees it
     */
    frame(now, lively) {
      if (steady) return paced(now, lively);
      if (!watch.frame(now, lively) || !automatic || preset === 'saver') return false;
      preset = lower(preset);
      fell = true;
      watch.reset();
      return 'now';
    },
    /** A level is about to be shown. @returns {boolean} the quality just went up */
    nextLevel() {
      watch.pause();
      steady?.pause();
      if (!automatic) return false;
      if (steady) return climb();
      if (fell || !watch.earned || rank(preset) >= rank(ceiling)) return false;
      preset = higher(preset);
      watch.trial();
      return true;
    },
    /** @param {number} devicePixelRatio @param {number} width @param {number} height */
    pixelRatio(devicePixelRatio, width, height) {
      screen = [devicePixelRatio, width, height];
      const ratio = crisp && preset === 'balanced' && automatic ? crisper(screen) : plain(screen);
      return ratio * (steady && automatic ? steady.sharpness : 1);
    },
  };
}
