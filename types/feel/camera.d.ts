/**
 * @param {import('three').PerspectiveCamera} camera
 * @param {() => { width: number, height: number }} size of the picture; a change of
 *   it ends both movements, as the game fits the board anew then
 */
export function createCameraMoves(camera: any, size: () => {
    width: number;
    height: number;
}): {
    readonly moving: boolean;
    /** @param {number} to how much nearer, such as 1.06 */
    lean(to: number, seconds?: number): void;
    /**
     * Goes over to where `change` puts the camera at once, and out of a lean on the way.
     * @param {() => void} change
     */
    glide(change: () => void, seconds?: number): void;
    /** Where the game puts the camera holds from now on. */
    stop: () => void;
    /** @param {number} dt seconds */
    update(dt: number): void;
};
/**
 * @file The two movements of the camera at a win (GF1, docs/game-feel.md): a lean
 * in while the party is on, and a glide, in place of a jump, to where the card
 * needs the board to be. The game's own fit decides where that is; this only goes
 * there. A game leaves both out in calm motion.
 */
/** Seconds of the lean and of the glide. */
export const LEAN_S: 0.5;
export const GLIDE_S: 0.45;
