/** What `quality.js` wants to know about this device. @param {any} renderer */
export function describeDevice(renderer: any): {
    userAgent: any;
    platform: any;
    maxTouchPoints: any;
    cores: any;
    memory: any;
    maxTextureSize: any;
    screenWidth: number;
    screenHeight: number;
    modern: boolean;
};
/**
 * For a while: a canvas that is off the page holds on to its buffers, tens of MB
 * on a tablet. This gives them back; the next `setSize` asks for them again.
 *
 * @param {import('three').WebGLRenderer} renderer
 */
export function rest(renderer: any): void;
/**
 * For good: also gives the WebGL context back, which `dispose` alone does not
 * promise. The canvas is then of no more use.
 *
 * @param {import('three').WebGLRenderer} renderer
 */
export function close(renderer: any): void;
/**
 * @typedef {Object} EngineOptions
 * @property {import('./types.js').QualityPreset} [quality] none: the engine picks
 * @property {'auto'|'steady'} [pace] how a slow device is met (IM4, `steady.js`); without it, as before. The
 *   game then gives `engine.beat` to its loop (`pace.js`)
 * @property {Readonly<Record<import('./types.js').QualityPreset, Readonly<import('./quality.js').Quality>>>} [table] a game's own qualities
 * @property {import('three').ToneMapping} [tone] the game's curve (`tone.js`)
 * @property {import('./lights.js').Board} [board] where the sun of the board stands
 * @property {{ actor: import('three').Material, scene: import('three').Material }} [ink] a game's own ink
 *   lines, which the quality shows and hides; without it, those of `materials.js`
 * @property {boolean} [fresh] fresher colours, lines in the hue of their figure, and a line round the
 *   figures on Battery saver too. For the whole page: give it to the first engine, before anything draws
 */
/**
 * @param {HTMLCanvasElement} canvas
 * @param {EngineOptions} [options]
 */
export function createEngine(canvas: HTMLCanvasElement, { quality, pace, table, tone, board, ink, fresh }?: EngineOptions): {
    canvas: HTMLCanvasElement;
    renderer: any;
    scene: any;
    camera: any;
    readonly preset: import("./types.js").QualityPreset;
    /** Ms between two moving pictures, for `createPace().frame`; 0: every frame. */
    readonly beat: number;
    readonly width: number;
    readonly height: number;
    resize: () => void;
    /** A preset fixes the quality; anything else goes back to automatic. @param {string} [next] */
    setQuality(next?: string): void;
    /** A level is about to be built: the one moment the quality may go up. */
    nextLevel(): void;
    /**
     * What the place of this level asks, so that its board stands out. Call it as the level is built, before
     * `compile` and the first picture. It holds until the next call.
     * @param {import('./place.js').Place|null} [place] none: as without
     */
    setPlace(place?: import("./place.js").Place | null): void;
    /**
     * "Extra clear", the setting a grown-up may turn on: a thicker line round the figures (on Battery saver too)
     * and surroundings that step far back. Takes hold at once, on the place that is set.
     * @param {boolean} on
     */
    setExtraClear(on: boolean): void;
    /** @param {import('three').ColorRepresentation} color */
    setBackground(color: any): void;
    /**
     * Makes the programs of everything under `part`, hidden things too, so that none is made in the middle of play.
     * Resolves when they are linked, where the browser can tell without waiting; elsewhere call it behind the start
     * screen. The programs of the shadow map are made at a draw (`warm`).
     * @param {import('three').Object3D} [part] in the scene
     * @returns {Promise<unknown>}
     */
    compile(part?: any): Promise<unknown>;
    /** Behind the start screen only: what it draws is not seen. @param {object} part in the scene */
    warm(part: object): void;
    render(lively?: boolean): void;
    dispose: () => any;
    close: () => void;
};
export type EngineOptions = {
    /**
     * none: the engine picks
     */
    quality?: import("./types.js").QualityPreset;
    /**
     * how a slow device is met (IM4, `steady.js`); without it, as before. The
     * game then gives `engine.beat` to its loop (`pace.js`)
     */
    pace?: "auto" | "steady";
    /**
     * a game's own qualities
     */
    table?: Readonly<Record<import("./types.js").QualityPreset, Readonly<import("./quality.js").Quality>>>;
    /**
     * the game's curve (`tone.js`)
     */
    tone?: any;
    /**
     * where the sun of the board stands
     */
    board?: import("./lights.js").Board;
    /**
     * a game's own ink
     * lines, which the quality shows and hides; without it, those of `materials.js`
     */
    ink?: {
        actor: any;
        scene: any;
    };
    /**
     * fresher colours, lines in the hue of their figure, and a line round the
     * figures on Battery saver too. For the whole page: give it to the first engine, before anything draws
     */
    fresh?: boolean;
};
