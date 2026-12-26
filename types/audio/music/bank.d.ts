/** Every note a theme can ask for, the most audible first. `own`: instruments besides those here. */
export function notesFor(theme: any, own?: {}): Map<any, any>;
/**
 * @param {any} ctx AudioContext / OfflineAudioContext
 * @param {{ now?: () => number, instruments?: Readonly<Record<string, import('./instruments.js').Instrument>> }} [env]
 *   a clock in ms that measures the work, and instruments besides those of instruments.js
 */
export function createBank(ctx: any, { now, instruments: own }?: {
    now?: () => number;
    instruments?: Readonly<Record<string, import("./instruments.js").Instrument>>;
}): {
    /** Keep what `theme` needs, drop the rest, and line up what is not built yet. */
    use(theme: any): void;
    /** Some work on one note: at most one note is finished per call. */
    work(budgetMs?: number): void;
    /** Everything at once, for tools and tests. */
    buildAll(): void;
    readonly pending: boolean;
    /**
     * The built note for `midi`, or null while its instrument is not complete or
     * the theme has none. `rate` is the playback rate that reaches the pitch.
     */
    get(instrument: any, midi: any, hard: any): {
        buffer: any;
        loop: any;
        rate: number;
    };
    /** Memory held by the built notes, in bytes (32-bit samples). */
    bytes(): number;
};
/** The instrument that plays each live voice of a theme. */
export const INSTRUMENT_OF: Readonly<{
    kalimba: "kalimba";
    marimba: "marimba";
    bell: "celesta";
    pluck: "pizz";
    flute: "flute";
    bass: "bass";
    pad: "pad";
    shaker: "brush";
    tick: "wood";
    celesta: "celesta";
    felt: "felt";
    pizz: "pizz";
    clarinet: "clarinet";
    organ: "organ";
    brush: "brush";
    wood: "wood";
}>;
export function isHard(instrument: any, layer: any): boolean;
