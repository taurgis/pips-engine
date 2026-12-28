/**
 * @param {{ save(): Object, change(patch: Object): void, extraTime(): void, breaks?: readonly number[] }} screen
 *   `breaks`: the game counts its breaks in something else than the levels of the others
 */
export function timePart(screen: {
    save(): any;
    change(patch: any): void;
    extraTime(): void;
    breaks?: readonly number[];
}): (HTMLDivElement | HTMLButtonElement)[];
