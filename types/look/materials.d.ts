/** Swaps the light model of every MeshStandardMaterial. Call before the first draw. */
export function installToonShading(): void;
/**
 * Fresher colours: the turn into shade and the side in the shade keep the figure's
 * own colour (LK3). For the whole page, and only programs made after it: call it
 * before the first draw. Without it the light is as it was.
 */
export function installFreshShade(): void;
/**
 * The matt material that everything starts from. With `finish`, a part of the toon
 * light for lacquered tin or polished brass, in a program of its own.
 *
 * @param {'tin'|'brass'} [finish]
 */
export function soft(finish?: "tin" | "brass"): any;
/**
 * Back faces pushed out along `inkNormal` (geo.js), or along the normal for a
 * shape that has none. Works on plain, instanced and skinned meshes.
 *
 * What stands on `foot` or higher keeps its line above `floor`, or the line
 * would sink into what it stands on. Both are heights in the model's own space.
 *
 * With `uOwn` at 1 the line takes its hue from the figure, `uDark` in luminance,
 * with a third of `uInk`. `uBack` moves the line away in depth only, so that it
 * shows round a figure and not in its folds. `line.js` sets these.
 */
export function inkMaterial(thickness: any, { foot, floor }: {
    foot: any;
    floor: any;
}): any;
/**
 * Lets a material of the scenery step back with the surroundings (`setMist`, or the
 * `mist` of an engine's `setPlace`): outside the rectangle of the board it goes
 * towards the mist's colour. Without a mist it looks as before. For scenery only:
 * a figure that wears it fades with the trees. Changes the material and returns it.
 *
 * @template {import('three').Material} M
 * @param {M} material
 * @returns {M}
 */
export function withMist<M extends any>(material: M): M;
/**
 * @param {Object} [mist] without it, or at `strength` and `grey` 0, the scenery is as it is
 * @param {string} [mist.color] what the scenery goes towards, as it shows on the screen
 * @param {number} [mist.strength] 0 to 1
 * @param {number} [mist.grey] how much of its colour it loses, 0 to 1
 * @param {number[]} [mist.box] the board, `[left, bottom, right, top]` in pixels of the drawing
 *   buffer, which stays as it is; without it, everything goes
 * @param {number} [mist.soft] pixels over which the mist comes up outside the box
 */
export function setMist({ color, strength, grey, box, soft: fade }?: {
    color?: string;
    strength?: number;
    grey?: number;
    box?: number[];
    soft?: number;
}): void;
/** The light in three steps. */
export const RAMP: "\nfloat toonRamp( const in float x ) {\n\tfloat a = smoothstep( 0.11, 0.21, x );\n\tfloat b = smoothstep( 0.53, 0.63, x );\n\treturn 0.52 * a + 0.48 * b;\n}\n";
/** Vertex colours only: the scenery, Pip and every part that keeps its own colour. */
export const plainMaterial: any;
/**
 * Vertex colours times a colour per instance, as far as the `tint` of a vertex
 * says: 1 takes the item's colour, 0 keeps its own, in between is a lighter shade.
 * Needs the attributes `tint` and (per instance) `instanceTint`.
 */
export const tintedMaterial: any;
/** The paint of the scenery behind a board. Figures never wear it. */
export const sceneryMaterial: any;
export namespace sceneryMist {
    namespace uMist {
        let value: any;
    }
    namespace uMistBox {
        let value_1: any;
        export { value_1 as value };
    }
    namespace uMistFade {
        let value_2: any;
        export { value_2 as value };
    }
}
/** Around figures and Pip. The engine hides it on Battery saver. */
export const actorInk: any;
/** Around the scenery. The engine hides it below High. */
export const sceneInk: any;
