/**
 * @param {HTMLElement} root
 * @param {any} callbacks the game's, with `createStage`, `onSettled`, `onLayer` and `onSfx`
 * @param {Object} screens
 * @param {(deps: any) => any} screens.start `{ callbacks, go, stage, from, hasMore }`
 * @param {(deps: any) => any} screens.map `{ callbacks, back }`
 * @param {{ name: string, create: ((deps: any) => any)|null }} screens.more the third screen: its name, which is
 *   also its `data-key` and class, and what makes it, `{ callbacks, back, stage }`
 * @param {boolean} [screens.backSound] Back clicks
 */
export function createHome(root: HTMLElement, callbacks: any, { start, map, more, backSound }: {
    start: (deps: any) => any;
    map: (deps: any) => any;
    more: {
        name: string;
        create: ((deps: any) => any) | null;
    };
    backSound?: boolean;
}): {
    open: (name?: string, from?: string | null) => void;
    /**
     * The picture on the card at the end of a part, in the one canvas of these
     * screens. @param {HTMLElement} parent already on the page
     * @param {(view: any) => void} setup @param {string} [quality]
     * @returns {() => void} takes it away
     */
    picture(parent: HTMLElement, setup: (view: any) => void, quality?: string): () => void;
    /** Draw again, after a choice or a new save. Where the child is on the other screens stays. */
    refresh(): void;
    close(): void;
};
