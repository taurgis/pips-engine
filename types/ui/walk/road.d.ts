/**
 * A piece of one row of the way. It stretches with its row, which cuts off what
 * goes past its edges.
 * @param {number[]} across where the whole row is, 0 to 100 from the left, at even steps upward
 * @param {{ from?: number, to?: number, lit?: boolean, layers: string[] }} piece the points it
 *   runs between, both included; `layers`: its strokes from the lowest up, each `home-path-<name>`
 */
export function road(across: number[], { from, to, lit, layers }: {
    from?: number;
    to?: number;
    lit?: boolean;
    layers: string[];
}): any;
/** The point in the middle of a row, where its stop is. */
export const MIDDLE: number;
export function bend(s: any): number;
export function acrossRow(i: any): number[];
