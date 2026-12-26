/**
 * Every part and instrument of a theme with the lowest and highest note it can
 * get, the most audible first: `[voice, layer, low, high]`. bank.js builds these.
 */
export function songRanges(theme: any): any;
/** composeBar for a theme with a song. */
export function composeSongBar(theme: any, seed: any, barIndex: any, planCache?: any): {
    barIndex: any;
    phraseIndex: number;
    barInPhrase: number;
    chord: {
        degree: any;
        root: any;
        tones: any[];
    };
    plan: any;
    byStep: any;
};
