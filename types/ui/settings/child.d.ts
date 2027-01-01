/**
 * @param {{ save(): Object, change(patch: Object): void, hasVoice(): boolean,
 *           moreSwitches?(): import('./switches.js').Switch[], progress?: () => unknown,
 *           fullscreen?: ReturnType<typeof import('../../platform/fullscreen.js').createFullscreen>,
 *           openVolume(): void, openLanguages(): void, openGrownups(): void }} screen
 * @returns {HTMLElement[]}
 */
export function childView(screen: {
    save(): any;
    change(patch: any): void;
    hasVoice(): boolean;
    moreSwitches?(): import("./switches.js").Switch[];
    progress?: () => unknown;
    fullscreen?: ReturnType<typeof import("../../platform/fullscreen.js").createFullscreen>;
    openVolume(): void;
    openLanguages(): void;
    openGrownups(): void;
}): HTMLElement[];
