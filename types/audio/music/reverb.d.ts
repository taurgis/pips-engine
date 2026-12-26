/**
 * Stereo IR as plain Float32Arrays [left, right]. Deterministic in (sampleRate, seconds, seed).
 * Energy is normalized so the wet gain alone sets the reverb level.
 */
export function generateImpulse(sampleRate: any, seconds?: number, seed?: number, rt60?: number): Float32Array<ArrayBuffer>[];
/**
 * Builds { input, output, convolver, fill } around a ConvolverNode. Connect sources to input
 * and output onward. With `later` the room is silent until `fill` has made it, bit by bit.
 */
export function createReverb(ctx: any, { seconds, seed, later }?: {
    seconds?: number;
    seed?: number;
    later?: boolean;
}): {
    input: any;
    output: any;
    convolver: any;
    fill: () => boolean;
};
