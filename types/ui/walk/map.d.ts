/**
 * @template {Part} P
 * @param {Object} deps
 * @param {P[]} deps.parts the live parts, in playing order
 * @param {number | null} deps.here the part where the child is, null when all is solved
 * @param {number | null} [deps.fresh] the part that was finished just now
 * @param {HTMLElement} deps.back the button to the screen before
 * @param {Element[]} [deps.extras] what more stands in the head
 * @param {{ title: string, place: (place: P['place']) => string, levels: (range: { from: number, to: number }) => string,
 *           level: (id: number) => string, done: (id: number) => string }} deps.words
 * @param {string[]} deps.layers the strokes of the way (`road.js`)
 * @param {(part: P) => Element} deps.stop the drawing of a stop
 * @param {() => Element} deps.sign the drawing on a solved level
 * @param {(id: number) => void} deps.onPlay
 * @param {(kind: string, onBack: () => void) => () => void} deps.onLayer
 * @param {() => void} [deps.onStop] a stop was tapped: its sound
 * @param {ScrollLogicalPosition} [deps.bringIn] where the level that waits comes when a part opens on a low screen
 * @param {boolean} [deps.rangeInHead] the numbers of an opened part stand beside its name too, for a low screen
 */
export function createMap<P extends Part>({ parts, here, fresh, back, extras, words, layers, stop, sign, onPlay, onLayer, onStop, bringIn, rangeInHead, }: {
    parts: P[];
    here: number | null;
    fresh?: number | null;
    back: HTMLElement;
    extras?: Element[];
    words: {
        title: string;
        place: (place: P["place"]) => string;
        levels: (range: {
            from: number;
            to: number;
        }) => string;
        level: (id: number) => string;
        done: (id: number) => string;
    };
    layers: string[];
    stop: (part: P) => Element;
    sign: () => Element;
    onPlay: (id: number) => void;
    onLayer: (kind: string, onBack: () => void) => () => void;
    onStop?: () => void;
    bringIn?: ScrollLogicalPosition;
    rangeInHead?: boolean;
}): {
    node: HTMLElement;
    draw: () => HTMLElement;
    back: () => boolean;
    close: () => void;
};
export type Part = import("./progress.js").Part;
