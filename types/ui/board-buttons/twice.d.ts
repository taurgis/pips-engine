/** @param {{ doc: Document, surface: Element, now: () => number }} options */
export function createTwice({ doc, surface, now }: {
    doc: Document;
    surface: Element;
    now: () => number;
}): {
    /**
     * A button was pressed. True when the board already took this as a touch.
     * @param {{ x: number, y: number }} middle @param {number} size
     */
    pressed(middle: {
        x: number;
        y: number;
    }, size: number): boolean;
    dispose(): void;
};
