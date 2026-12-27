/** @param {{ save(): Object, change(patch: Object): void, extraTime(): void }} screen */
export function timePart(screen: {
    save(): any;
    change(patch: any): void;
    extraTime(): void;
}): (HTMLDivElement | HTMLButtonElement)[];
