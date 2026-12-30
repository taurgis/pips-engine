/**
 * @typedef {{ name: string, done: number, of: number, here?: boolean }} Place
 *   `here` is where the child is now; a place with nothing done shows only then.
 */
/**
 * @param {object} game every text in the language of now
 * @param {Place[]} game.places in the order of the journey
 * @param {string[]} game.clever what was said at the clever moments
 * @param {string} game.about one line on what a child has to think about in this game
 * @param {string} game.ask a question for the child
 * @returns {import('./corner-progress.js').Progress}
 */
export function journeyProgress({ places, clever, about, ask }: {
    places: Place[];
    clever: string[];
    about: string;
    ask: string;
}): import("./corner-progress.js").Progress;
/**
 * `here` is where the child is now; a place with nothing done shows only then.
 */
export type Place = {
    name: string;
    done: number;
    of: number;
    here?: boolean;
};
