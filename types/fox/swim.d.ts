/** @typedef {import('./sheet.js').Sheet} Sheet */
/** `long`: seconds from his seat to his seat again; `every`: when he goes once more; `still`: the
 *  moment that shows it best, for calm motion; `sunk`: how far under where he floats the sand is;
 *  `sheet`: his body `t` seconds into it. */
export const SWIM: Readonly<{
    long: 3.1;
    every: 5.6;
    still: 1.86;
    sunk: 0.071;
    sheet: typeof swimming;
}>;
export type Sheet = import("./sheet.js").Sheet;
/**
 * What a fox that swims takes.
 */
export type Swim = Readonly<{
    long: number;
    every: number;
    still: number;
    sheet: (t: number) => import("./sheet.js").Sheet;
}>;
/** His body `t` seconds into it, where that is from his seat, and how he leans into his round. */
declare function swimming(t: number): import("./sheet.js").Sheet & {
    size: number;
    turn: number;
    bank: number;
    hw: number;
    hr: number;
    gx: number;
    gy: number;
    gz: number;
};
export {};
