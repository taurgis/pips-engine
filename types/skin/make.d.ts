/**
 * @param {import('../creatures/animals.js').Kind & { apart?: RegExp }} kind
 * @param {{ high: number, balanced: number, saver: number }} [caps]
 */
export function makeSkin(kind: import("../creatures/animals.js").Kind & {
    apart?: RegExp;
}, caps?: {
    high: number;
    balanced: number;
    saver: number;
}): {
    of: string;
    names: string[];
    stroke: boolean;
    high: import("./pack.js").Packed;
    balanced: import("./pack.js").Packed;
};
/** The file that keeps a skin. @param {ReturnType<typeof makeSkin>} skin */
export function skinText(skin: ReturnType<typeof makeSkin>): string;
/** The most triangles an animal may have in all, at each quality. */
export const CAPS: Readonly<{
    high: 1280;
    balanced: 690;
    saver: 390;
}>;
