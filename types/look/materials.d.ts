/** Swaps the light model of every MeshStandardMaterial. Call before the first draw. */
export function installToonShading(): void;
/**
 * Back faces pushed out along `inkNormal` (geo.js), or along the normal for a
 * shape that has none. Works on plain, instanced and skinned meshes.
 *
 * What stands on `foot` or higher keeps its line above `floor`, or the line
 * would sink into what it stands on. Both are heights in the model's own space.
 */
export function inkMaterial(thickness: any, { foot, floor }: {
    foot: any;
    floor: any;
}): any;
/** The light in three steps. */
export const RAMP: "\nfloat toonRamp( const in float x ) {\n\tfloat a = smoothstep( 0.11, 0.21, x );\n\tfloat b = smoothstep( 0.53, 0.63, x );\n\treturn 0.52 * a + 0.48 * b;\n}\n";
export function soft(): any;
/** Vertex colours only: the scenery, Pip and every part that keeps its own colour. */
export const plainMaterial: any;
/**
 * Vertex colours times a colour per instance, as far as the `tint` of a vertex
 * says: 1 takes the item's colour, 0 keeps its own, in between is a lighter shade.
 * Needs the attributes `tint` and (per instance) `instanceTint`.
 */
export const tintedMaterial: any;
/** Around figures and Pip. The engine hides it on Battery saver. */
export const actorInk: any;
/** Around the scenery. The engine hides it below High. */
export const sceneInk: any;
