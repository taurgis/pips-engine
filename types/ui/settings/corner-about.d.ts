/**
 * @param {{ save(): Object, change(patch: Object): void, crashAvailable(): boolean,
 *           privacyPage(): string, open(view: string): void }} screen
 */
export function aboutPart(screen: {
    save(): any;
    change(patch: any): void;
    crashAvailable(): boolean;
    privacyPage(): string;
    open(view: string): void;
}): (HTMLParagraphElement | HTMLAnchorElement | HTMLButtonElement)[];
