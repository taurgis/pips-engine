/** @param {{ add(outline: number[][], colour: string): any }} marks @param {typeof KINDS[number]} kind */
export function makeButterfly(marks: {
    add(outline: number[][], colour: string): any;
}, kind: (typeof KINDS)[number]): {
    wings: ({
        side: number;
        piece: any;
        lift: number;
        colour?: undefined;
        under?: undefined;
    } | {
        side: number;
        piece: any;
        lift: number;
        colour: string;
        under: string;
    })[];
    body: any;
    feelers: {
        piece: any;
        above: number[][];
        beside: number[][];
    }[];
    legs: {
        beside: number[][];
        piece: any;
    }[];
    shown: any;
};
/**
 * Writes one butterfly. `shut` 0: seen from above, the wings raised by `angle`.
 * `shut` 1: seen from the side, the two wings closed above its back.
 * @param {{ array: Float32Array, colours: Float32Array }} into the sheet's positions and colours
 * @returns {boolean} whether the colours changed
 */
export function paintButterfly({ array, colours }: {
    array: Float32Array;
    colours: Float32Array;
}, parts: any, { at, size, angle, shut, facing, tilt }: {
    at: any;
    size: any;
    angle: any;
    shut: any;
    facing: any;
    tilt: any;
}): boolean;
/** `under`: the colour of the wings when they are closed. `opens`: whether it suns itself with open wings. */
export const KINDS: {
    wing: string;
    hind: string;
    spot: string;
    pupil: string;
    under: string;
    opens: boolean;
    size: number;
}[];
export function rim(outline: any): any;
