/** @typedef {{ rest: 'limit'|'break'|null, last: boolean, other: number|null }} Result */
/** `title` is the heading, `line` what Pip says about this level, both already
 *  translated. `picture` stands between them.
 *  @typedef {{ title: string, line: string|null, picture?: Element|null }} Words */
/** `primary` takes the focus. `dispose` runs when the card goes. `say` and `mood`:
 *  what Pip says aloud with it, when that is not the line or the title.
 *  @typedef {{ node: HTMLElement, primary: HTMLElement, say?: string, mood?: any, dispose?(): void }} Card */
/**
 * @typedef {{ canReadAloud(): boolean, onReadAloud(text: string): void, onHome(): void, onMap(): void,
 *   onNext(): void, onAgain(): void, onOther(): void, onMoreTime(goOn: () => void): void }} CardCallbacks
 *   the game's callbacks that the buttons of a card call
 */
/**
 * Where a game's card differs. Every default is what most games do.
 *
 * @typedef {Object} CardLook
 * @property {string} [againKey] `data-key` of the small Again
 * @property {string} [lastKey] `data-key` of the way to the map after the last level
 * @property {(n: number) => Record<string, number>} [level] the placeholders of `play.level`
 * @property {string} [wordClass] on the words of a button, none with ''
 * @property {string} [smallClass] on Again and the other level
 * @property {string} [lineClass] on Pip's line
 * @property {boolean} [doneWithRest] "all done" also beside a break or added time
 * @property {(result: Result) => string} [classOf] the classes of the card
 * @property {string|null} [restClass] a class that goes when a grown-up adds time
 * @property {((callbacks: any) => Node)|null} [ends] more ways on after the last level
 * @property {() => void} [onChange] the card holds other things now
 */
/**
 * @param {Result} result
 * @param {Words} words
 * @param {CardCallbacks} callbacks
 * @param {CardLook} [look]
 * @returns {Card}
 */
export function createCard(result: Result, words: Words, callbacks: CardCallbacks, { againKey, lastKey, level, wordClass, smallClass, lineClass, doneWithRest, classOf, restClass, ends, onChange, }?: CardLook): Card;
export type Result = {
    rest: "limit" | "break" | null;
    last: boolean;
    other: number | null;
};
/**
 * `title` is the heading, `line` what Pip says about this level, both already
 * translated. `picture` stands between them.
 */
export type Words = {
    title: string;
    line: string | null;
    picture?: Element | null;
};
/**
 * `primary` takes the focus. `dispose` runs when the card goes. `say` and `mood`:
 * what Pip says aloud with it, when that is not the line or the title.
 */
export type Card = {
    node: HTMLElement;
    primary: HTMLElement;
    say?: string;
    mood?: any;
    dispose?(): void;
};
/**
 * the game's callbacks that the buttons of a card call
 */
export type CardCallbacks = {
    canReadAloud(): boolean;
    onReadAloud(text: string): void;
    onHome(): void;
    onMap(): void;
    onNext(): void;
    onAgain(): void;
    onOther(): void;
    onMoreTime(goOn: () => void): void;
};
/**
 * Where a game's card differs. Every default is what most games do.
 */
export type CardLook = {
    /**
     * `data-key` of the small Again
     */
    againKey?: string;
    /**
     * `data-key` of the way to the map after the last level
     */
    lastKey?: string;
    /**
     * the placeholders of `play.level`
     */
    level?: (n: number) => Record<string, number>;
    /**
     * on the words of a button, none with ''
     */
    wordClass?: string;
    /**
     * on Again and the other level
     */
    smallClass?: string;
    /**
     * on Pip's line
     */
    lineClass?: string;
    /**
     * "all done" also beside a break or added time
     */
    doneWithRest?: boolean;
    /**
     * the classes of the card
     */
    classOf?: (result: Result) => string;
    /**
     * a class that goes when a grown-up adds time
     */
    restClass?: string | null;
    /**
     * more ways on after the last level
     */
    ends?: ((callbacks: any) => Node) | null;
    /**
     * the card holds other things now
     */
    onChange?: () => void;
};
