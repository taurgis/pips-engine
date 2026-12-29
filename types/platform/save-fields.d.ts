/**
 * @template {Record<string, number>} V
 * @template {string} Q
 * @param {{ volumes: V, locales: readonly string[], qualities: readonly Q[], limits: readonly number[],
 *   breaks: readonly number[], feats: readonly string[], highestLevel?: number }} known `volumes`: the
 *   sliders with where they start. `highestLevel` is far above the number of levels, so that a newer
 *   save is not cut short
 */
export function createFields<V extends Record<string, number>, Q extends string>({ volumes, locales, qualities, limits, breaks, feats, highestLevel }: {
    volumes: V;
    locales: readonly string[];
    qualities: readonly Q[];
    limits: readonly number[];
    breaks: readonly number[];
    feats: readonly string[];
    highestLevel?: number;
}): {
    /** Level numbers, each once and in order. @returns {number[]} */
    levels(input: any): number[];
    /** Clever moments, each once, in the order of the first time. @returns {string[]} */
    feats: (input: any) => string[];
    /**
     * What was earned last: one of the parts or sets of `size` levels, or a clever moment.
     *
     * @template {'part'|'set'} G
     * @param {unknown} input @param {G} group @param {number} size
     * @returns {Record<G, number> | { feat: string } | null}
     */
    newest<G extends "part" | "set">(input: unknown, group: G, size: number): Record<G, number> | {
        feat: string;
    } | null;
    /** How often each idea went well without help, 0 to 9. @returns {Record<string, number>} */
    help(input: any): Record<string, number>;
    /** From `muted` to `crashPromptDismissed`: the same fields in the same order in every game. */
    settings(raw: any): {
        muted: boolean;
        soundChosen: boolean;
        mix: { [name in keyof V]: number; };
        locale: string;
        localeChosen: boolean;
        quality: "auto" | Q;
        calm: boolean;
        extraClear: boolean;
        readAloud: boolean;
        leftHanded: boolean;
        parental: {
            limitMin: number;
            breakEvery: number;
        };
        playToday: {
            day: string;
            seconds: number;
            bonus: number;
            levels: number;
            sinceBreak: number;
        };
        crashReports: boolean;
        crashPromptDismissed: boolean;
    };
};
export function isObject(value: any): value is any;
export function count(value: unknown, max: number): number;
