/** Conservative upper bound for speech duration at `rate`, plus a safety buffer. */
export function watchdogDelayMs(text: any, rate?: number): number;
/**
 * Best voice for a locale or null, by region order. Skips nameless voices (iOS 14
 * bug), other languages, and online voices (`localService: false`).
 */
export function pickVoice(voices: any, locale: any): any;
/**
 * The game's reader. `speak` must be called inside the tap (iOS). While a line
 * is read, the music steps back (sound.js listens on the speech bus). A game
 * with music of its own hears how a line goes by the hooks of `speak`, which
 * says whether the line was taken; a line that is stopped calls neither.
 *
 * @param {{ getLocale(): string, isEnabled(): boolean, isMuted?(): boolean }} options `isEnabled` is the
 *   switch for reading aloud, `isMuted` the one for all sound
 * @param {ConstructorParameters<typeof LineReader>[0] & { lines?: Lines }} [env] injectable for tests;
 *   `lines`: another voice than the device's `speechSynthesis`
 * @returns {Reader}
 */
export function createReader({ getLocale, isEnabled, isMuted }: {
    getLocale(): string;
    isEnabled(): boolean;
    isMuted?(): boolean;
}, env?: ConstructorParameters<typeof LineReader>[0] & {
    lines?: Lines;
}): Reader;
export const READ_RATE: 0.85;
/**
 * What speaks for the reader: one line at a time. `speak` says whether the line
 * was taken; `onEnd` is called when it is done, `onUnavailable` when it could not
 * be read after all.
 *
 * @typedef {{
 *   canSpeak(locale: string): boolean,
 *   speak(text: string, locale: string, hooks?: { onEnd?: () => void, onUnavailable?: () => void }): boolean,
 *   cancel(): void,
 *   dispose?(): void,
 *   voiceListeners: Set<() => void>,
 * }} Lines
 *
 * @typedef {{
 *   canSpeak(): boolean, silenced(): boolean, hasVoice(): boolean, onVoices(listener: () => void): void,
 *   speak(text: string, hooks?: { onEnd?: () => void, onUnavailable?: () => void }): boolean,
 *   stop(): void, close(): void,
 * }} Reader
 */
/**
 * One reader: speaks one line at a time, cancels the previous one. Games use
 * createReader; this is here for their tests of what a device does.
 */
export class LineReader {
    /**
     * @param {{
     *   synth?: object,
     *   Utterance?: any,
     *   voiceWaitMs?: number,
     *   watchdogMs?: (line: string) => number,
     *   setTimer?: (fn: () => void, ms: number) => any,
     *   clearTimer?: (id: any) => void,
     * }} [env] injectable for tests
     */
    constructor({ synth, Utterance, voiceWaitMs, watchdogMs, setTimer, clearTimer, }?: {
        synth?: object;
        Utterance?: any;
        voiceWaitMs?: number;
        watchdogMs?: (line: string) => number;
        setTimer?: (fn: () => void, ms: number) => any;
        clearTimer?: (id: any) => void;
    });
    synth: any;
    Utterance: any;
    current: any;
    _pending: {
        line: string;
        locale: string;
        onEnd: () => void;
        onUnavailable: () => void;
        timer: any;
    };
    _voiceless: boolean;
    _probe: any;
    _previousHandler: any;
    _watchdog: any;
    _voiceWaitMs: number;
    _watchdogMs: (line: string) => number;
    _setTimer: (fn: () => void, ms: number) => any;
    _clearTimer: (id: any) => void;
    _supportsVoiceEvents: boolean;
    voiceListeners: Set<any>;
    _onVoicesChanged: () => void;
    get supported(): boolean;
    /** The device's list is still empty after a wait: it has no voice. */
    _noteVoiceless(): void;
    /**
     * Can a line in `locale` be spoken? False without speechSynthesis or when the
     * device lists voices but none of its own for this language. An empty voice list means
     * "not loaded yet" (Chrome/Safari fill it asynchronously), so we stay hopeful
     * and re-check on `voiceschanged`; when it stays empty, the device has no voice.
     *
     * @param {string} locale
     * @returns {boolean}
     */
    canSpeak(locale: string): boolean;
    voiceFor(locale: any): any;
    _clearWatchdog(): void;
    _clearPending(): void;
    _clearTimers(): void;
    _flushPending(): void;
    _speakWithVoice(line: any, voice: any, onEnd: any): boolean;
    /**
     * @param {string} text
     * @param {string} locale language id of i18n/
     * @param {{ onEnd?: () => void, onUnavailable?: () => void }} [hooks]
     * @returns {boolean} true when speech was handed to the browser or queued for voice load
     */
    speak(text: string, locale: string, { onEnd, onUnavailable }?: {
        onEnd?: () => void;
        onUnavailable?: () => void;
    }): boolean;
    _unlockInGesture(): void;
    /** Lets go of the device's voice list. */
    dispose(): void;
    /** Stops speech and pending voice waits; a cancelled line's callbacks are NOT called. */
    cancel(): void;
}
/**
 * What speaks for the reader: one line at a time. `speak` says whether the line
 * was taken; `onEnd` is called when it is done, `onUnavailable` when it could not
 * be read after all.
 */
export type Lines = {
    canSpeak(locale: string): boolean;
    speak(text: string, locale: string, hooks?: {
        onEnd?: () => void;
        onUnavailable?: () => void;
    }): boolean;
    cancel(): void;
    dispose?(): void;
    voiceListeners: Set<() => void>;
};
/**
 * What speaks for the reader: one line at a time. `speak` says whether the line
 * was taken; `onEnd` is called when it is done, `onUnavailable` when it could not
 * be read after all.
 */
export type Reader = {
    canSpeak(): boolean;
    silenced(): boolean;
    hasVoice(): boolean;
    onVoices(listener: () => void): void;
    speak(text: string, hooks?: {
        onEnd?: () => void;
        onUnavailable?: () => void;
    }): boolean;
    stop(): void;
    close(): void;
};
