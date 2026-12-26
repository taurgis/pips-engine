export namespace speechBus {
    /** @param {boolean} next true while the device voice reads a line */
    function set(next: boolean): void;
    /** @param {(speaking: boolean) => void} listener @returns {() => void} unsubscribe */
    function onChange(listener: (speaking: boolean) => void): () => void;
    /** @param {() => void} stop how to end the line that is being read @returns {() => void} unsubscribe */
    function onStop(stop: () => void): () => void;
    function stop(): void;
}
