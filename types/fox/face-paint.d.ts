/**
 * His eyes and mouth for this moment: what is painted, and the bones that hide and squash his eyes.
 * @param {Record<string, any>} bones of figure.js
 * @param {ReturnType<typeof createFacePaint>} paint
 * @param {import('./sheet.js').Sheet} sheet @param {import('./figure.js').Face} face
 */
export function applyFace(bones: Record<string, any>, paint: ReturnType<typeof createFacePaint>, sheet: import("./sheet.js").Sheet, face: import("./figure.js").Face): void;
/** One for each Pip: his own face. */
export function createFacePaint(): {
    material: any;
    uniforms: {
        uLid: {
            value: {
                x: number;
                y: number;
                z: number;
                w: number;
            };
        };
        uMouth: {
            value: {
                x: number;
                y: number;
                z: number;
                w: number;
            };
        };
    };
};
