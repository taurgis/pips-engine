/**
 * @param {{ counts?: string }} [options] the name of the counter in `playToday`
 */
export function createPlayLimits({ counts }?: {
    counts?: string;
}): {
    counts: string;
    /**
     * Add played seconds. One step counts for at most 5, so that a sleeping
     * device does not use up the day.
     *
     * @param {any} save
     * @param {number} seconds
     * @returns {Object} the new `playToday`
     */
    add(save: any, seconds: number, now?: Date): any;
    /**
     * Count one finished level, and say which rest follows it: `'limit'` needs
     * a grown-up to go on, `'break'` is a soft reminder and starts counting
     * again once given.
     *
     * @param {any} save
     * @returns {{ playToday: Object, rest: 'limit'|'break'|null }}
     */
    finish(save: any, now?: Date): {
        playToday: any;
        rest: "limit" | "break" | null;
    };
    /**
     * A grown-up gives a little more time today. A level is never interrupted,
     * so the day can be far over its limit: the extra minutes count from now then.
     *
     * @param {any} save
     * @returns {Object} the new `playToday`
     */
    more(save: any, now?: Date): any;
};
export namespace levelLimits {
    export { counts };
    /**
     * Add played seconds. One step counts for at most 5, so that a sleeping
     * device does not use up the day.
     *
     * @param {any} save
     * @param {number} seconds
     * @returns {Object} the new `playToday`
     */
    export function add(save: any, seconds: number, now?: Date): any;
    /**
     * Count one finished level, and say which rest follows it: `'limit'` needs
     * a grown-up to go on, `'break'` is a soft reminder and starts counting
     * again once given.
     *
     * @param {any} save
     * @returns {{ playToday: Object, rest: 'limit'|'break'|null }}
     */
    export function finish(save: any, now?: Date): {
        playToday: any;
        rest: "limit" | "break" | null;
    };
    /**
     * A grown-up gives a little more time today. A level is never interrupted,
     * so the day can be far over its limit: the extra minutes count from now then.
     *
     * @param {any} save
     * @returns {Object} the new `playToday`
     */
    export function more(save: any, now?: Date): any;
}
