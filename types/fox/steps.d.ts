export function createSteps(): {
    /**
     * Put his paws where they are now. @param {Sheet} s changed in place @param {number} dt
     * @param {number} facing how far he is turned on the floor @param {boolean} loose he is off the floor
     */
    update(s: Sheet, dt: number, facing: number, loose: boolean): void;
};
export type Sheet = import("./poses.js").Sheet;
