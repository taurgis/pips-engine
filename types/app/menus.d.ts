/**
 * Takes what `createAround` takes, and what follows. `onSettingsClosed` and `layer` are its own.
 *
 * @param {Omit<Parameters<typeof createAround>[0], 'layer'|'onSettingsClosed'> & {
 *   levels: readonly { id: number, place: any, dots: any }[],
 *   createHome: (callbacks: any) => any,
 *   onPlay: (levelId: number) => void,
 *   prepare?: (levelId: number) => Promise<void>|null,
 *   pass?: (swap: () => void) => unknown,
 *   onMine?: () => void,
 *   onUpdate: () => void,
 *   onSettled?: () => void,
 *   createStage?: (canvas: HTMLCanvasElement) => any,
 *   holdStage?: boolean,
 *   layerStays?: boolean,
 *   homeState?: (save: any) => Record<string, any>,
 * }} deps `createHome` makes the start screen. `prepare` makes a level ready while the screen that asked for it
 *   is still there (null: nothing to wait for); `pass` goes over to it with no hard cut (false: it did not, as
 *   one is on its way). `holdStage`: the start screen's figures wait while a level is made. `layerStays`: a screen
 *   or the back button over a level that is on its way lets it go. `homeState` adds to what the start screen shows.
 */
export function createMenus({ levels, createHome, onPlay, prepare, pass, onMine, onUpdate, onSettled, createStage, holdStage, layerStays, homeState, ...deps }: Omit<Parameters<typeof createAround>[0], "layer" | "onSettingsClosed"> & {
    levels: readonly {
        id: number;
        place: any;
        dots: any;
    }[];
    createHome: (callbacks: any) => any;
    onPlay: (levelId: number) => void;
    prepare?: (levelId: number) => Promise<void> | null;
    pass?: (swap: () => void) => unknown;
    onMine?: () => void;
    onUpdate: () => void;
    onSettled?: () => void;
    createStage?: (canvas: HTMLCanvasElement) => any;
    holdStage?: boolean;
    layerStays?: boolean;
    homeState?: (save: any) => Record<string, any>;
}): {
    /** The start screen, as `createHome` made it: for a picture of a game's own. */
    home: any;
    moreTime: (granted: () => void) => void;
    tired: (again: () => void) => void;
    mine: () => void;
    /** @param {string} [name] a screen that lies over the start screen, such as `map` */
    showHome(name?: string): void;
    /** A choice was applied, maybe one that the start screen shows. */
    applied(): void;
    crashed: () => void;
    updateReady(): void;
};
import { createAround } from './around.js';
