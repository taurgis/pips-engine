/**
 * @param {{ save(): Object, change(patch: Object): void, installWay(): 'prompt'|'ios'|'browser'|'installed',
 *           offlineReady(): boolean, install(): void, open(view: string): void,
 *           qualities?: readonly { id: string, text: string }[] }} screen `qualities`: the game's own
 */
export function gamePart(screen: {
    save(): any;
    change(patch: any): void;
    installWay(): "prompt" | "ios" | "browser" | "installed";
    offlineReady(): boolean;
    install(): void;
    open(view: string): void;
    qualities?: readonly {
        id: string;
        text: string;
    }[];
}): any[];
