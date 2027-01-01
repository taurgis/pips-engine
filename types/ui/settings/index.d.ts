/**
 * What a game does differently. Around the dialog: a class on its overlay, work
 * that runs while it is open (`opened` returns what stops it), and work after a
 * part of the grown-ups corner was chosen. On its pages: `extraClear`, the game
 * has that setting (its save keeps `extraClear`, and its board obeys it);
 * `switches`, the game's own, after the others on the first page and under
 * accessibility; `qualities` in place of the engine's picture qualities, in the
 * order shown; `breaks`, what a break can be counted to (0 is off); `gameMore`,
 * what else the corner says about the game, under "The game": it is asked with the
 * screen, whose `save` and `change` it may use.
 *
 * @typedef {{
 *   extraClear?: boolean,
 *   switches?: (save: any, change: (patch: Object) => void) => import('./switches.js').Switch[],
 *   qualities?: readonly { id: string, text: string }[],
 *   breaks?: readonly number[],
 *   gameMore?: (screen: { save(): any, change(patch: Object): void }) => HTMLElement[],
 *   counts?: string,
 *   overlayClass?: string,
 *   opened?: (card: HTMLElement, body: HTMLElement) => () => void,
 *   partShown?: (card: HTMLElement, body: HTMLElement) => void,
 * }} SettingsLook
 */
/**
 * What the game does for the settings. `onImport` answers 'ok', 'invalid' or
 * 'storage_failed'; `onLayer` puts a layer on the device's back button.
 * `newerSave` says that a newer version of the game saved here, so that nothing
 * is written: the game that gives it has the word `settings.newerSave`.
 *
 * @typedef {{
 *   getSave: () => any,
 *   onChange: (patch: Object) => void,
 *   onReset: () => void,
 *   onExport: () => string,
 *   onImport: (text: string) => string,
 *   storageWorks: () => boolean,
 *   newerSave?: () => boolean,
 *   hasVoice: () => boolean,
 *   onVoices: (listener: () => void) => void,
 *   onSfx: (name: string) => void,
 *   installWay: () => 'prompt'|'ios'|'browser'|'installed',
 *   offlineReady: () => boolean,
 *   onInstall: () => void,
 *   onInstallChange: (listener: () => void) => void,
 *   crashAvailable: () => boolean,
 *   privacyPage?: () => string,
 *   progress?: () => import('./corner-progress.js').Progress,
 *   onExtraTime: () => void,
 *   onLayer: (kind: string, onBack: () => void) => () => void,
 *   onClose: () => void,
 * }} SettingsCallbacks
 */
/**
 * @param {HTMLElement} [_root] dialogs are mounted on the body
 * @param {SettingsCallbacks} [callbacks]
 * @param {SettingsLook} [look]
 * @returns {{ open(name?: string, options?: { part?: string }): void, close(): void }}
 */
export function createSettings(_root?: HTMLElement, callbacks?: SettingsCallbacks, look?: SettingsLook): {
    open(name?: string, options?: {
        part?: string;
    }): void;
    close(): void;
};
/**
 * What a game does differently. Around the dialog: a class on its overlay, work
 * that runs while it is open (`opened` returns what stops it), and work after a
 * part of the grown-ups corner was chosen. On its pages: `extraClear`, the game
 * has that setting (its save keeps `extraClear`, and its board obeys it);
 * `switches`, the game's own, after the others on the first page and under
 * accessibility; `qualities` in place of the engine's picture qualities, in the
 * order shown; `breaks`, what a break can be counted to (0 is off); `gameMore`,
 * what else the corner says about the game, under "The game": it is asked with the
 * screen, whose `save` and `change` it may use.
 */
export type SettingsLook = {
    extraClear?: boolean;
    switches?: (save: any, change: (patch: any) => void) => import("./switches.js").Switch[];
    qualities?: readonly {
        id: string;
        text: string;
    }[];
    breaks?: readonly number[];
    gameMore?: (screen: {
        save(): any;
        change(patch: any): void;
    }) => HTMLElement[];
    counts?: string;
    overlayClass?: string;
    opened?: (card: HTMLElement, body: HTMLElement) => () => void;
    partShown?: (card: HTMLElement, body: HTMLElement) => void;
};
/**
 * What the game does for the settings. `onImport` answers 'ok', 'invalid' or
 * 'storage_failed'; `onLayer` puts a layer on the device's back button.
 * `newerSave` says that a newer version of the game saved here, so that nothing
 * is written: the game that gives it has the word `settings.newerSave`.
 */
export type SettingsCallbacks = {
    getSave: () => any;
    onChange: (patch: any) => void;
    onReset: () => void;
    onExport: () => string;
    onImport: (text: string) => string;
    storageWorks: () => boolean;
    newerSave?: () => boolean;
    hasVoice: () => boolean;
    onVoices: (listener: () => void) => void;
    onSfx: (name: string) => void;
    installWay: () => "prompt" | "ios" | "browser" | "installed";
    offlineReady: () => boolean;
    onInstall: () => void;
    onInstallChange: (listener: () => void) => void;
    crashAvailable: () => boolean;
    privacyPage?: () => string;
    progress?: () => import("./corner-progress.js").Progress;
    onExtraTime: () => void;
    onLayer: (kind: string, onBack: () => void) => () => void;
    onClose: () => void;
};
