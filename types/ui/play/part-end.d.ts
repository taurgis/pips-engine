/**
 * What a game says and draws on its cards of a lasting reward.
 *
 * @typedef {Object} PartEndLook
 * @property {(result: any, words: any) => Card} card the game's ordinary card
 * @property {(feat: any) => { title: string, line: string, picture: Element }} treasure what a treasure says and shows
 * @property {(part: number, end: boolean) => { title: string, line: string }} part what a finished part says; `end`: the journey is done
 * @property {() => { done: string, on: string }} ways the words of the two ways on
 * @property {string} [pictureClass] where the game draws the guest
 * @property {string} [lastKey] `data-key` of the way to the map after the last part
 * @property {(end: boolean, rest: 'limit'|'break'|null) => string} [classOf] what the card of a part adds to its classes
 * @property {string} [lineClass] on Pip's line
 * @property {string} [wordClass] on the words of a way, none with ''
 * @property {((callbacks: any) => Node)|null} [ends] more ways on after the last level
 * @property {() => void} [onChange] the card holds other things now
 */
/**
 * @param {any} result
 * @param {any} words of the ordinary card
 * @param {any} callbacks the game's, with `showPart(picture, part, end)`, which draws the guest and gives a way to stop
 * @param {PartEndLook} look
 * @returns {Card | null}
 */
export function createPartEnd(result: any, words: any, callbacks: any, look: PartEndLook): Card | null;
export function createWay(key: string, art: any, text: string, onClick: () => void, wordClass?: string): HTMLButtonElement;
/**
 * What a game says and draws on its cards of a lasting reward.
 */
export type PartEndLook = {
    /**
     * the game's ordinary card
     */
    card: (result: any, words: any) => Card;
    /**
     * what a treasure says and shows
     */
    treasure: (feat: any) => {
        title: string;
        line: string;
        picture: Element;
    };
    /**
     * what a finished part says; `end`: the journey is done
     */
    part: (part: number, end: boolean) => {
        title: string;
        line: string;
    };
    /**
     * the words of the two ways on
     */
    ways: () => {
        done: string;
        on: string;
    };
    /**
     * where the game draws the guest
     */
    pictureClass?: string;
    /**
     * `data-key` of the way to the map after the last part
     */
    lastKey?: string;
    /**
     * what the card of a part adds to its classes
     */
    classOf?: (end: boolean, rest: "limit" | "break" | null) => string;
    /**
     * on Pip's line
     */
    lineClass?: string;
    /**
     * on the words of a way, none with ''
     */
    wordClass?: string;
    /**
     * more ways on after the last level
     */
    ends?: ((callbacks: any) => Node) | null;
    /**
     * the card holds other things now
     */
    onChange?: () => void;
};
export type Card = import("./card.js").Card;
