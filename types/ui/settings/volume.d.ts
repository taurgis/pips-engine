/**
 * @param {{ save(): Object, change(patch: Object): void, tune(patch: Object): void,
 *           sfx(name: 'button'): void }} screen
 * @returns {HTMLElement[]}
 */
export function volumeView(screen: {
    save(): any;
    change(patch: any): void;
    tune(patch: any): void;
    sfx(name: "button"): void;
}): HTMLElement[];
