/**
 * @param {Leg[]} legs @param {any} detail
 * @param {{ fur: string, paw?: string, thick: number, size: number[], claw?: string | null, end?: number }} look
 *   `size` is the paw as halves `[x, y, z]`
 */
export function legParts(legs: Leg[], detail: any, { fur, paw, thick, size: [sx, sy, sz], claw, end }: {
    fur: string;
    paw?: string;
    thick: number;
    size: number[];
    claw?: string | null;
    end?: number;
}): ({
    name: string;
    in: string;
    pivot: number[];
    shapes: any[];
    details?: undefined;
} | {
    name: string;
    in: string;
    pivot: number[];
    shapes: any[];
    details: any[];
})[];
/** Where a point of the body, as it was built, is now, in the frame of the root.
 *  @param {any} body its bone, already placed @param {number[]} pivot of the body @param {number[]} at */
export function onBody(body: any, pivot: number[], at: number[]): any[];
/**
 * Where a paw is: where the walk has it (`out`, away from its place), or as far
 * as `lifted` says on its way to `held`, a point of its own such as under the chin.
 * @param {Leg} spec @param {number[] | undefined} out @param {number} [lifted] 0 to 1
 * @param {number[]} [held]
 */
export function pawAt({ foot }: Leg, out?: number[] | undefined, lifted?: number, held?: number[]): any[];
/** Put a leg from its hip to its paw. @param {Record<string, any>} bone @param {Leg} spec
 *  @param {number[]} hip @param {number[]} at the sole @param {number} [tilt] toes down
 *  @param {number} [thin] 0 to 1, for a leg that reaches far (see `slim`) */
export function setLeg(bone: Record<string, any>, spec: Leg, hip: number[], at: number[], tilt?: number, thin?: number): void;
export function leg(key: string, hip: number[], foot: number[], phase: number, ankle?: number): {
    key: string;
    hip: number[];
    foot: number[];
    phase: number;
    ankle: number;
};
export function feetOf(legs: Leg[]): {
    [k: string]: {
        at: number[];
        phase: number;
    };
};
export function pawsOf(legs: Leg[]): string[];
export type Leg = {
    key: string;
    hip: number[];
    foot: number[];
    phase: number;
    ankle: number;
};
