/**
 * @param {{
 *   context: () => any,
 *   output: () => any,
 *   book: ReturnType<typeof import('./effects.js').createEffects>,
 *   theme: () => any,
 *   rng: () => number,
 *   budget: any,
 *   dip: (to: [number, number]) => void,
 * }} sound `context` and `output`: the AudioContext and where effects go; `book`:
 *   the game's sounds; `theme`: the one that is playing; `budget`: the voices of
 *   the effects; `dip`: the music steps back
 */
export function createEffectTurns({ context, output, book: { soundOf, effectPlan }, theme, rng, budget, dip }: {
    context: () => any;
    output: () => any;
    book: ReturnType<typeof import("./effects.js").createEffects>;
    theme: () => any;
    rng: () => number;
    budget: any;
    dip: (to: [number, number]) => void;
}): {
    cut: (channel: any) => void;
    telling: () => number;
    /** Forget the channels, when the context goes. */
    clear: () => void;
    /**
     * One effect, `lead` seconds from now. Says in how many seconds it has ended,
     * or null when it was left out.
     */
    play(name: any, detail: any, lead: any): any;
};
