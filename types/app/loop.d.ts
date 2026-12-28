/**
 * @param {Object} hooks
 * @param {(dt: number, lively: boolean) => void} hooks.board draw the board; `dt`
 *   is the time since it was last drawn
 * @param {() => { lively?: boolean, calm?: boolean }} [hooks.motion] what moves
 *   on the board; without it every frame is drawn
 * @param {() => number} [hooks.beat] ms between two moving pictures, as the engine
 *   says (`engine.beat`); 0: every frame
 * @param {(now: number, lively: boolean) => void} [hooks.drawn] after a picture of
 *   the board, for a game that judges for itself whether the device keeps up
 * @param {() => void} [hooks.paused] pictures stop coming: the time until the
 *   next says nothing about the device
 * @param {(dt: number) => void} hooks.always on every frame of the screen
 * @param {() => void} hooks.onHidden
 * @param {() => void} hooks.onVisible
 */
export function createLoop({ board, motion, beat, drawn, paused, always, onHidden, onVisible, }: {
    board: (dt: number, lively: boolean) => void;
    motion?: () => {
        lively?: boolean;
        calm?: boolean;
    };
    beat?: () => number;
    drawn?: (now: number, lively: boolean) => void;
    paused?: () => void;
    always: (dt: number) => void;
    onHidden: () => void;
    onVisible: () => void;
}): {
    start: () => void;
    /** Everything stands still, as when the page is hidden, until it is let go. @param {boolean} next */
    hold(next: boolean): void;
    /** @param {string} name @param {boolean} covered */
    cover(name: string, covered: boolean): void;
};
