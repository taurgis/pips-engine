/**
 * The pieces of one bird looking to the right, its feet at 0, 0.
 * @param {{ add(outline: number[][], colour: string): any }} marks @param {keyof typeof BIRDS} kind
 */
export function makeBird(marks: {
    add(outline: number[][], colour: string): any;
}, kind: keyof typeof BIRDS): {
    legs: {
        x: number;
        piece: any;
    }[];
    tail: any[];
    farWing: any;
    body: any[];
    head: any[];
    wing: any[];
};
/**
 * @typedef {object} BirdPose
 * @property {[number, number, number]} at the middle between its feet
 * @property {1|-1} facing 1 looks to the right, -1 to the left
 * @property {number} wing how far the near wing is raised, 0 folded to 1 high
 * @property {number} tail how far the tail is lifted, in radians
 * @property {number} bob how far the body dips, 0 to 1
 * @property {[number, number]} step how far each foot is ahead of its place and lifted
 * @property {number} lift how far it is off its perch, in a hop
 */
/**
 * @param {Float32Array} array the sheet's positions
 * @param {ReturnType<typeof makeBird>} parts
 * @param {BirdPose} pose
 */
export function paintBird(array: Float32Array, parts: ReturnType<typeof makeBird>, { at, facing, wing, tail, bob, step, lift }: BirdPose, size?: number): void;
export namespace BIRDS {
    namespace dunnock {
        let back: string;
        let wing: string;
        let streak: string;
        let breast: string;
        let face: string;
        let belly: string;
        let beak: string;
    }
    namespace robin {
        let back_1: string;
        export { back_1 as back };
        let wing_1: string;
        export { wing_1 as wing };
        let streak_1: string;
        export { streak_1 as streak };
        let breast_1: string;
        export { breast_1 as breast };
        let face_1: string;
        export { face_1 as face };
        let belly_1: string;
        export { belly_1 as belly };
        let beak_1: string;
        export { beak_1 as beak };
    }
}
export type BirdPose = {
    /**
     * the middle between its feet
     */
    at: [number, number, number];
    /**
     * 1 looks to the right, -1 to the left
     */
    facing: 1 | -1;
    /**
     * how far the near wing is raised, 0 folded to 1 high
     */
    wing: number;
    /**
     * how far the tail is lifted, in radians
     */
    tail: number;
    /**
     * how far the body dips, 0 to 1
     */
    bob: number;
    /**
     * how far each foot is ahead of its place and lifted
     */
    step: [number, number];
    /**
     * how far it is off its perch, in a hop
     */
    lift: number;
};
