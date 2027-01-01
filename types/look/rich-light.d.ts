/**
 * The numbers a shader reads, per part. A part that is not shown leaves the light as it is.
 *
 * @param {RichLight} look
 * @param {boolean|{ shade?: boolean, ground?: boolean, rim?: boolean }} [shown]
 * @returns {{ define: string, values: Record<string, Vector3|Vector4|number> }[]}
 */
export function richNumbers(look: RichLight, shown?: boolean | {
    shade?: boolean;
    ground?: boolean;
    rim?: boolean;
}): {
    define: string;
    values: Record<string, Vector3 | Vector4 | number>;
}[];
/**
 * For every toon material of the page, and only programs made after it: call it
 * once, before the first draw.
 *
 * @param {RichLight} look
 */
export function installRichLight(look: RichLight): void;
/**
 * The same light for chosen materials only. `wear` takes a material or an object,
 * whose toon materials all wear it then; call it before they are first drawn.
 * With `renderer`, only the programs of that renderer get the light, so a
 * material that two screens share stays as it was on the other one.
 *
 * @param {RichLight} look
 * @param {{ renderer?: object }} [options]
 */
export function createRichLight(look: RichLight, { renderer }?: {
    renderer?: object;
}): {
    /** @template T @param {T} target a material, or an object and what is in it @returns {T} */
    wear<T>(target: T): T;
    /**
     * False, or a part set to false, leaves those who wear it as they were there, without a new shader.
     * @param {Parameters<typeof richNumbers>[1]} next
     */
    show(next: Parameters<typeof richNumbers>[1]): void;
    /** New numbers for parts it already has, such as a floor that moved with the screen. @param {RichLight} next */
    change(next: RichLight): void;
};
/**
 * each part is off until it is given; `{}` is that part with its own numbers
 */
export type RichLight = {
    /**
     * the side in
     * the shade goes towards `cool` (times `gain`), the side in the sun towards `warm` (times `sun`); `k` is
     * how much of both, 0 to 1. On faces no more than 0.6, or skin turns purple.
     */
    shade?: {
        cool?: string;
        warm?: string;
        k?: number;
        gain?: number;
        sun?: number;
    };
    /**
     * within
     * `high` above `floor` (world units) the light drops to `dark`, and `mix` of `bounce` comes back up
     */
    ground?: {
        bounce?: string;
        floor?: number;
        high?: number;
        dark?: number;
        mix?: number;
    };
    /**
     * a rim of `sky`
     * where a surface turns away, between `from` and `to`, in place of the broad one; `wash` of it also on
     * what looks up
     */
    rim?: {
        sky?: string;
        k?: number;
        from?: number;
        to?: number;
        wash?: number;
    };
};
