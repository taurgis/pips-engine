/** @file Who waits for something on the board: `wait` gives a promise, `done` keeps it. */
export function createWaiting(): {
    readonly open: boolean;
    done(): void;
    /** @returns {Promise<void>} */
    wait(): Promise<void>;
};
