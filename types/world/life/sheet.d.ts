/** A list of flat coloured triangles whose corners are written anew when they move. */
export function sheet(): {
    /** A flat polygon, given in any coordinates that `write` turns into the world. */
    add(outline: any, colour: any): {
        local: any;
        colour: any;
        start: number;
        faces: any;
    };
    pieces: {
        local: number[][];
        colour: Color;
        start: number;
        faces: number[][];
    }[];
    build(): any;
};
/** Puts the corners of a piece of a sheet where `place` says. */
export function write(array: any, piece: any, place: any): void;
