/**
 * How tense the chord under `step` is, in dB, going there little by little from the chord before it.
 *
 * @internal
 */
export function tensionAt(song: any, step: any): number;
/**
 * What each note of a line gets: `gain` on its loudness and `hold`, the share of its written
 * length that it sounds.
 * @param {number[][]} line `[step from the start of the phrase, midi, length]`
 * @param {{ song: any, from: number, rootOf: (step: number) => number }} under the tune, the step of it on which the
 *   line begins, and the root of the chord on a step of the line
 */
export function express(line: number[][], { song, from, rootOf }: {
    song: any;
    from: number;
    rootOf: (step: number) => number;
}): {
    gain: number;
    hold: number;
}[];
