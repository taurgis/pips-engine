/** The tiles, all on one screen of a phone. @param {any} screen */
export function progressPart(screen: any): HTMLDivElement[];
/** The name of the open tile, for the top of the dialog. @param {any} screen */
export function detailTitle(screen: any): any;
/** What a tap on a tile opens. @param {any} screen */
export function progressDetail(screen: any): any[];
/**
 * A road is drawn as small blocks. A row is a name with something at its end.
 */
export type Road = ("done" | "busy" | "open")[];
/**
 * `figure` is large: a number, or nothing. `text` is one to three words. `details` is what a tap
 * opens, with `title` above it (else `text`).
 */
export type Detail = {
    title?: string;
    rows?: {
        text: string;
        mark?: string;
        end?: string;
        tick?: boolean;
    }[];
    chips?: string[];
    help?: string;
};
/**
 * What a game says, every text already in the language of now.
 */
export type Tile = {
    id: string;
    drawing: import("../base/icons.js").IconName;
    figure?: string;
    text: string;
    title?: string;
    road?: Road;
    details: Detail[];
};
/**
 * A road is drawn as small blocks. A row is a name with something at its end.
 */
export type Progress = {
    tiles: Tile[];
    ask?: {
        text: string;
        more: string;
    };
};
