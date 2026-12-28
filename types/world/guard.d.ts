/** @param {(error: unknown, part: string) => void} [report] by default to the console */
export function createGuard(report?: (error: unknown, part: string) => void): {
    /** A new level: every part may try again. */
    reset(): void;
    /** @param {string} name */
    broken: (name: string) => boolean;
    /**
     * @template T @param {string} name @param {() => T} run @returns {T | undefined}
     */
    safely<T>(name: string, run: () => T): T | undefined;
};
