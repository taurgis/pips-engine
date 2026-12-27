export class MusicEngine {
    /**
     * @param {any} ctx AudioContext / OfflineAudioContext
     * @param {{ music: AudioNode, musicIn?: AudioNode, reverbSend?: GainNode }} graph destination for song buses
     * @param {{
     *   themes: Readonly<Record<string, any>>,
     *   seed?: number,
     *   now?: () => number,
     *   dress?: (theme: any) => any,
     *   instruments?: Readonly<Record<string, import('./instruments.js').Instrument>>,
     *   beside?: (theme: any) => any[],
     * }} options `themes` each under its own `id`, with a `menu` among them; `now` (ms) measures the
     *   building; `dress` gives the theme as it is played now, the same object for as
     *   long as nothing about it changes (a change starts at the next bar line);
     *   `instruments` that a theme may name besides those of instruments.js; `beside`
     *   the themes whose built notes are held together with those of the one given
     */
    constructor(ctx: any, graph: {
        music: AudioNode;
        musicIn?: AudioNode;
        reverbSend?: GainNode;
    }, { themes, seed, now, dress, instruments, beside }: {
        themes: Readonly<Record<string, any>>;
        seed?: number;
        now?: () => number;
        dress?: (theme: any) => any;
        instruments?: Readonly<Record<string, import("./instruments.js").Instrument>>;
        beside?: (theme: any) => any[];
    });
    ctx: any;
    graph: {
        music: AudioNode;
        musicIn?: AudioNode;
        reverbSend?: GainNode;
    };
    themes: Readonly<Record<string, any>>;
    dress: (theme: any) => any;
    instruments: Readonly<Record<string, import("./instruments.js").Instrument>>;
    beside: (theme: any) => any[];
    seed: number;
    rng: () => number;
    budget: VoiceBudget;
    bank: {
        use(theme: any, beside?: any[]): void;
        work(budgetMs?: number): void;
        buildAll(): void;
        readonly pending: boolean;
        get(instrument: any, midi: any, hard: any): {
            buffer: any;
            loop: any;
            rate: number;
        };
        bytes(): number;
    };
    song: {
        theme: any;
        seed: number;
        startStep: number;
        bus: any;
        live: any;
        planCache: Map<any, any>;
        seats: Map<any, any>;
        sides: number;
    };
    pendingTheme: any;
    restarting: boolean;
    songCount: number;
    retired: any[];
    /** How far each layer is from the beat now (s). */
    wander: {};
    bar: {
        barIndex: any;
        phraseIndex: number;
        barInPhrase: number;
        chord: {
            degree: any;
            root: any;
            tones: any[];
        };
        plan: any;
        byStep: any;
    };
    /** Request a theme; it starts at the next bar line (or immediately if nothing plays yet). */
    setTheme(id: any): void;
    /**
     * After a silence: a theme with a tune starts again with its question at bar 1
     * instead of going on in the middle of a bar. One without just goes on.
     */
    restart(): void;
    /** The theme that is sounding now, or will start next. */
    get themeId(): any;
    /** Seconds per step of the song that is (or will be) playing. */
    stepSeconds(): number;
    /** A little of the work on the notes of the theme that plays. Cheap when all is built. */
    build(): void;
    /** All notes of a theme at once, for tools and tests that do not run in real time. */
    prepare(themeId?: string): void;
    /** How loud a layer of the song that plays is now, 0 to 1, on top of the theme's own weight. */
    levelOf(_layer: any): number;
    /** The bar of the tune on which a song that takes over begins: the first one. */
    startBar(_theme: any, _step: any): number;
    /** Called on every step of the song that plays, after its bar is written and before its notes are put down. */
    everyStep(_theme: any, _songStep: any, _time: any): void;
    _startSong(themeId: any, step: any, time: any): void;
    _pruneRetired(): void;
    /** Called by the sequencer for every 16th-note step, `time` is on the audio clock. */
    onStep(step: any, time: any): void;
    /** One of the tones of a seat, made once per song. */
    _toned(instrument: any, side: any, tone: any): any;
    /** A fixed place per instrument and side, made once per song. */
    _seat(instrument: any, side: any): any;
    /**
     * One built note of `dur` seconds: a blown or damped one is let go then, a
     * struck one rings on. Returns false when the instrument is not built yet.
     * `out`: where it goes, instead of its seat in the song.
     */
    _sample({ voice, layer, side, vel: played }: {
        voice: any;
        layer: any;
        side: any;
        vel: any;
    }, midi: any, start: any, dur: any, vel: any, cents: any, priority: any, out?: any): boolean;
    /** The buffer of a built note, playing from `start` to `end`; a loop may begin `offset` seconds on. */
    _source(note: any, rate: any, start: any, end: any, offset: any): any;
    _play(event: any, at: any, stepSeconds: any, swell: any): void;
}
import { VoiceBudget } from './sequencer.js';
