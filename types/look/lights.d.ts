/**
 * Where the sun of a board stands, what it looks at, and the box its shadow
 * covers, seen from the sun. A game's own: a board that lies flat and one that
 * stands upright are lit from another side.
 * @typedef {{ at: number[], to: number[], left: number, right: number, top: number, bottom: number }} Board
 */
/**
 * Warm sky from above and a low sun from the front left. With `board`, the sun can
 * also cast a shadow over it, and a cool fill comes from behind. The engine decides
 * per quality whether it does cast.
 *
 * @param {import('three').Scene} scene
 * @param {{ board?: Board|null|false }} [options]
 * @returns {DirectionalLight} the sun
 */
export function addLights(scene: any, { board }?: {
    board?: Board | null | false;
}): DirectionalLight;
/**
 * Battery saver leaves the fill from behind out: one light less to work out for
 * every pixel.
 *
 * @param {DirectionalLight} sun from `addLights(scene, { board })`
 * @param {boolean} wanted
 */
export function useFill(sun: DirectionalLight, wanted: boolean): void;
/**
 * Where the sun of a board stands, what it looks at, and the box its shadow
 * covers, seen from the sun. A game's own: a board that lies flat and one that
 * stands upright are lit from another side.
 */
export type Board = {
    at: number[];
    to: number[];
    left: number;
    right: number;
    top: number;
    bottom: number;
};
