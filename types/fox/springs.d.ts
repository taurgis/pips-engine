/** Chance that is the same each time, for when he blinks and looks round. @param {number} seed */
export function dice(seed: number): () => number;
/** @file The springs of Pip's body, one for each thing motion.js moves. Pure numbers. */
/** Height of a paw that stands. */
export const PAW_REST: 0.075;
export namespace SPRINGS {
    let hipsX: number[];
    let hipsY: number[];
    let hipsZ: number[];
    let hipsTip: number[];
    let hipsLean: number[];
    let squash: number[];
    let breath: number[];
    let chestX: number[];
    let chestY: number[];
    let chestLean: number[];
    let chestTwist: number[];
    let headX: number[];
    let headY: number[];
    let headZ: number[];
    let headTwist: number[];
    let earLx: number[];
    let earLy: number[];
    let earLz: number[];
    let earRx: number[];
    let earRy: number[];
    let earRz: number[];
    let gazeX: number[];
    let gazeY: number[];
    let lids: number[];
    let mouth: number[];
    let scarfX: number[];
    let scarfZ: number[];
    let pawLx: number[];
    let pawLy: number[];
    let pawLz: number[];
    let pawLfree: number[];
    let pawRx: number[];
    let pawRy: number[];
    let pawRz: number[];
    let pawRfree: number[];
    let feet: number[];
    let feetTip: number[];
    let stand: number[];
    let crouch: number[];
    let bow: number[];
    let aside: number[];
    let lie: number[];
    let doze: number[];
    let rump: number[];
    let tailX: number[];
    let tailY: number[];
    let tailTwist: number[];
    let keySpeed: number[];
}
