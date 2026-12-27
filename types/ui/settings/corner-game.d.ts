/**
 * @param {{ save(): Object, change(patch: Object): void, installWay(): 'prompt'|'ios'|'browser'|'installed',
 *           offlineReady(): boolean, install(): void, open(view: string): void }} screen
 */
export function gamePart(screen: {
    save(): any;
    change(patch: any): void;
    installWay(): "prompt" | "ios" | "browser" | "installed";
    offlineReady(): boolean;
    install(): void;
    open(view: string): void;
}): any[];
