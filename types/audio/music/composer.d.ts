export { harmonyTonic } from "./theory.js";
export function stepsPerBar(theme: any): number;
export const LAYERS: readonly string[];
export function composeBar(theme: any, seed: any, barIndex: any, planCache?: any): {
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
