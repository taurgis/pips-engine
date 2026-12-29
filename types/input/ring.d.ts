/** @typedef {{ x: number, y: number }} Point */
/**
 * The stop the ring goes to: the nearest one the arrow points at, else the one
 * farthest back, so that pressing on goes round.
 *
 * @template {Point} T
 * @param {T[]} stops
 * @param {Point} at
 * @param {number[]} way one of `ARROWS`
 * @param {{ level?: number }} [options] pixels two stops may differ and still stand in one column or
 *   row: more where the camera looks a little from above
 * @returns {T|Point}
 */
export function nextStop<T extends Point>(stops: T[], at: Point, [dx, dy]: number[], { level }?: {
    level?: number;
}): T | Point;
/**
 * The stop beside this one that the arrow points at, or null at the edge.
 *
 * @param {Point[]} stops @param {Point} at @param {number[]} way @param {{ level?: number }} [options]
 */
export function beside(stops: Point[], at: Point, way: number[], options?: {
    level?: number;
}): Point;
/**
 * The stop the ring stands on, or the nearest: a camera may have moved.
 *
 * @template {Point} T @param {T[]} stops @param {Point} at @returns {T}
 */
export function nearest<T extends Point>(stops: T[], at: Point): T;
/**
 * A plain button of the screen of a level, not one of a card or a dialog: the
 * arrows may leave it.
 *
 * @param {any} target what has the focus
 * @param {string} [selector] which buttons those are
 * @returns {HTMLElement|null}
 */
export function playButton(target: any, selector?: string): HTMLElement | null;
/** The ring, on the page and out of sight. @param {Document} document */
export function createMark(document: Document): HTMLDivElement;
/** Stands the ring on a point and shows it. @param {HTMLElement} mark @param {Point} point */
export function putMark(mark: HTMLElement, { x, y }: Point): void;
export namespace ARROWS {
    let ArrowLeft: number[];
    let ArrowUp: number[];
    let ArrowRight: number[];
    let ArrowDown: number[];
}
export type Point = {
    x: number;
    y: number;
};
