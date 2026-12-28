export function makeDragonfly(marks: any, kind: any): {
    wings: {
        root: number;
        side: number;
        angle: number;
        fore: boolean;
        edge: any;
        fill: any;
        dot: any;
    }[];
    parts: any[];
};
/** Writes one dragonfly: seen from above, turned by `heading`. `beat` is the phase of its wings, or null at rest. */
export function paintDragonfly(array: any, fly: any, [ox, oy, oz]: [any, any, any], heading: any, beat: any): void;
/** Where a flight is at `t`: a few darts with a stop in the air after each. It turns as a dart begins. */
export function flightAt({ points, t, dart, hover, from, rest }: {
    points: any;
    t: any;
    dart: any;
    hover: any;
    from: any;
    rest: any;
}): {
    at: At;
    heading: any;
    done: boolean;
};
/** @typedef {[number, number, number]} At */
export const INK: "#21343b";
export function oval(cx: any, cy: any, rx: any, ry: any, n?: number): any[][];
export function rim(outline: any, by?: number): any;
export const KINDS: {
    body: string;
    band: string;
    eye: string;
}[];
export function restHeading(facing: any): number;
export type At = [number, number, number];
