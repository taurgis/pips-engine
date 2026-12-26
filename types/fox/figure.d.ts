/**
 * `geometry`: his shape, if it was made ahead (shape.js `pipShapes`). He disposes of it.
 * @param {{ preset?: import('../look/types.js').QualityPreset, geometry?: BufferGeometry,
 *           extras?: Readonly<import('./shape.js').Extras> }} [options]
 */
export function createFigure({ preset, extras, geometry }?: {
    preset?: import("../look/types.js").QualityPreset;
    geometry?: BufferGeometry;
    extras?: Readonly<import("./shape.js").Extras>;
}): {
    group: any;
    bones: Record<string, Bone>;
    /** His skin as one mesh, for a tool that reads it. */
    skin: any;
    /** @param {import('./poses.js').Sheet} sheet @param {Face} face */
    apply: (sheet: import("./poses.js").Sheet, face: Face) => void;
    dispose(): void;
};
/**
 * What his face and neck do, on top of the sheet.
 */
export type Face = {
    pitch: number;
    yaw: number;
    roll: number;
    twist: number;
    breathe: number;
    earLx: number;
    earLy: number;
    earLz: number;
    earRx: number;
    earRy: number;
    earRz: number;
    gazeX: number;
    gazeY: number;
    lids: number;
    mouth: number;
    scarfX: number;
    scarfZ: number;
};
