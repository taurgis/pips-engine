/** Half of each side of the box round a shape. @param {import('three').BufferGeometry} shape */
export function halves(shape: any): number[];
/**
 * Whether a part is of the skin. Spines and shapes made another way than as a
 * blob or a cylinder are not, and a patch without an ink line (a cheek, the
 * inside of an ear) lies on it.
 * @param {{ joint: string, shape: any, line: boolean }} part
 * @param {RegExp} [apart] joints of this kind that must not run into the rest
 */
export function joins({ joint, shape, line }: {
    joint: string;
    shape: any;
    line: boolean;
}, apart?: RegExp): boolean;
/**
 * A mark of the shapes a skin was made from: it changes when one of them does.
 * @param {{ joint: string, shape: any }[]} parts those that join, at the quality "high"
 */
export function skinStamp(parts: {
    joint: string;
    shape: any;
}[]): string;
