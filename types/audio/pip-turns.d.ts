/**
 * @param {{
 *   win: any,
 *   now: () => number,
 *   context: () => any,
 *   output: () => any,
 *   quiet: () => boolean,
 *   telling: () => number,
 *   dip: (to: [number, number]) => void,
 *   wait?: number,
 * }} sound `context` and `output`: the AudioContext and where his voice goes;
 *   `quiet`: nothing of his may start now; `telling`: the audio clock at which
 *   the last effect that tells something ends; `dip`: the music steps back;
 *   `wait`: the longest (s) a line waits for that
 */
export function createPipTurns({ win, now, context, output, quiet, telling, dip, wait: longest }: {
    win: any;
    now: () => number;
    context: () => any;
    output: () => any;
    quiet: () => boolean;
    telling: () => number;
    dip: (to: [number, number]) => void;
    wait?: number;
}): {
    say: (text: any, mood: any, after?: number) => void;
    hush: () => void;
    /** A line to say when it is its turn; the last one wins. The context is there. */
    ask(text: any, mood: any): void;
    /** The line that came while the context slept, once. */
    takeWaiting(): any;
};
/** How long a line of Pip, or the answer to a tap, is worth keeping while the context wakes. */
export const WAIT_MS: 1000;
