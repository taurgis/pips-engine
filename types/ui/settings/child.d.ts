/**
 * @param {{ save(): Object, change(patch: Object): void, hasVoice(): boolean,
 *           openVolume(): void, openLanguages(): void, openGrownups(): void }} screen
 * @returns {HTMLElement[]}
 */
export function childView(screen: {
    save(): any;
    change(patch: any): void;
    hasVoice(): boolean;
    openVolume(): void;
    openLanguages(): void;
    openGrownups(): void;
}): HTMLElement[];
