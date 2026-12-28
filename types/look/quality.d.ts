/**
 * The qualities of a game that wants something else of one of them.
 * @param {Partial<Record<QualityPreset, Partial<Quality>>>} [changes]
 * @returns {Readonly<Record<QualityPreset, Readonly<Quality>>>}
 */
export function qualityTable(changes?: Partial<Record<QualityPreset, Partial<Quality>>>): Readonly<Record<QualityPreset, Readonly<Quality>>>;
/**
 * An iPhone or iPad still on iOS 15 or older (no longer updated: iPhone 6s and 7,
 * iPad Air 2), or any screen 320 px wide. An installed web app on an iPad may name
 * no version; what the browser can do then tells.
 * @param {Device} device
 */
export function isOld(device: Device): boolean;
/**
 * Where "auto" starts. Phones and tablets start at Balanced, iOS 15-17 above all:
 * those are the oldest devices still around, and Safari tells little else about them.
 * @param {Device} device
 * @returns {QualityPreset}
 */
export function firstQuality(device: Device): QualityPreset;
/**
 * Screen pixels drawn per CSS pixel. `old` is `isOld` of the device.
 * @param {QualityPreset} preset
 * @param {number} devicePixelRatio
 * @param {number} width CSS pixels
 * @param {number} height CSS pixels
 * @param {boolean} [old]
 * @param {Readonly<Record<QualityPreset, Readonly<Quality>>>} [table] a game's own qualities
 */
export function pixelRatioFor(preset: QualityPreset, devicePixelRatio: number, width: number, height: number, old?: boolean, table?: Readonly<Record<QualityPreset, Readonly<Quality>>>): number;
/**
 * Judges windows of three seconds of frames. Two below `slowFps` say: step down.
 * The limit is under 30 on purpose, so an iPad in Low Power Mode keeps its look.
 * `goodRun` windows in a row at `goodFps` or more earn a climb. A quality that was
 * climbed to is on trial: it has to stay at `trialFps`.
 */
export function createFrameWatch({ slowFps, window, patience, goodFps, goodRun, trialFps, }?: {
    slowFps?: number;
    window?: number;
    patience?: number;
    goodFps?: number;
    goodRun?: number;
    trialFps?: number;
}): {
    sample: (dt: number) => boolean;
    /**
     * A picture was drawn. Pictures at the resting rate are held back on purpose
     * and say nothing about the device, so only the time between two lively ones
     * counts. Short bursts add up to the three seconds.
     * @param {number} now ms @param {boolean} lively
     * @returns {boolean} step down now
     */
    frame(now: number, lively: boolean): boolean;
    /** A level loads or programs are built: the next two pictures say nothing. */
    pause(): void;
    /** True after `goodRun` good windows in a row. */
    readonly earned: boolean;
    /** The quality went up: count anew, and hold it to the stricter limit. */
    trial(): void;
    reset(): void;
};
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
export function createAutoQuality(device: Device, choice?: string, table?: Readonly<Record<QualityPreset, Readonly<Quality>>>, { pace }?: {
    pace?: "auto" | "steady";
}): {
    readonly preset: import("./types.js").QualityPreset;
    /** Ms between two moving pictures; 0: every frame of the screen. */
    readonly beat: number;
    /** A grown-up's choice, or "auto" again. @param {string} [next] */
    choose(next?: string): void;
    /**
     * A picture was drawn. @param {number} now @param {boolean} lively
     * @returns {'now'|'rest'|false} the quality changed: take it on now, or at a picture
     *   at rest, where nobody sees it
     */
    frame(now: number, lively: boolean): "now" | "rest" | false;
    /** A level is about to be shown. @returns {boolean} the quality just went up */
    nextLevel(): boolean;
    /** @param {number} devicePixelRatio @param {number} width @param {number} height */
    pixelRatio(devicePixelRatio: number, width: number, height: number): number;
};
/** @typedef {import('./types.js').QualityPreset} QualityPreset */
/** From the lightest to the richest. @type {ReadonlyArray<QualityPreset>} */
export const QUALITY_PRESETS: ReadonlyArray<QualityPreset>;
/**
 * `actorInk` is the ink line around figures and Pip, `sceneInk` the one around the scenery,
 * `fill` the cool light from behind, `sharpness` a factor on the pixels of the screen
 * that a step between the qualities may lower (1: as sharp as the preset allows).
 * @typedef {{ pixelRatio: number, maxPixels: number, shadows: boolean, shadowMapSize: number,
 *   actorInk: boolean, sceneInk: boolean, fill: boolean, sharpness: number }} Quality
 */
/** @type {Readonly<Record<QualityPreset, Readonly<Quality>>>} */
export const QUALITY: Readonly<Record<QualityPreset, Readonly<Quality>>>;
/**
 * A device with time to spare may draw Balanced this much sharper (LK6): on an iPad
 * about one and a half times the pixels.
 */
export const CRISP: 1.25;
export function lower(preset: QualityPreset): QualityPreset;
/**
 * What the browser tells about the device. `modern` is false where Safari lacks
 * what version 16 added.
 */
export type Device = {
    userAgent?: string;
    platform?: string;
    maxTouchPoints?: number;
    cores?: number;
    memory?: number;
    maxTextureSize?: number;
    screenWidth?: number;
    screenHeight?: number;
    modern?: boolean;
};
export type QualityPreset = import("./types.js").QualityPreset;
/**
 * `actorInk` is the ink line around figures and Pip, `sceneInk` the one around the scenery,
 * `fill` the cool light from behind, `sharpness` a factor on the pixels of the screen
 * that a step between the qualities may lower (1: as sharp as the preset allows).
 */
export type Quality = {
    pixelRatio: number;
    maxPixels: number;
    shadows: boolean;
    shadowMapSize: number;
    actorInk: boolean;
    sceneInk: boolean;
    fill: boolean;
    sharpness: number;
};
