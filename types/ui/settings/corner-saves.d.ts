/**
 * @param {{ storageWorks(): boolean, newerSave?(): boolean, open(view: string): void, openReset(): void }} screen
 */
export function savesPart(screen: {
    storageWorks(): boolean;
    newerSave?(): boolean;
    open(view: string): void;
    openReset(): void;
}): (HTMLDivElement | HTMLButtonElement)[];
