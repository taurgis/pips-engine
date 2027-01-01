/**
 * @param {{ save(): Object, change(patch: Object): void, installWay(): 'prompt'|'ios'|'browser'|'installed',
 *           offlineReady(): boolean, install(): void, open(view: string): void,
 *           qualities?: readonly { id: string, text: string }[],
 *           gameMore?(): HTMLElement[] }} screen `qualities`: the game's own. `gameMore`: what else
 *   the game has about itself, under the quality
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
    gameMore?(): HTMLElement[];
}): any[];
