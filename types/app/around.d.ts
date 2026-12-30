/**
 * @param {Object} deps
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back
 * @param {{ speak(text: string): void, canSpeak(): boolean, hasVoice(): boolean,
 *   onVoices(listener: () => void): void }} deps.reader
 * @param {{ way(): any, offlineReady(): any, ask(): any, onChange(listener: () => void): any }} deps.install
 * @param {() => { readonly save: any, change(patch: any): void, keep(patch: any): void, store(): void,
 *   replace(next: any): void }} deps.state from `createState`; asked each time, so that it may come later
 * @param {() => boolean} deps.playing the game itself is on the screen
 * @param {(name: any, detail?: any) => void} deps.sfx
 * @param {(callbacks: any) => any} deps.createPrompts the cards
 * @param {(callbacks: any) => any} deps.createSettings the settings screen
 * @param {{ more(save: any): any, counts?: string }} deps.limits the play limits, for more time today
 * @param {{ exportSave: any, importSave(text: string): { status: string, save?: any }, resetProgress(save: any): any,
 *   storageWorks: any }} deps.store what the game's `platform/store.js` gives
 * @param {() => boolean} deps.crashAvailable whether this build can report crashes
 * @param {() => string} [deps.privacyPage]
 * @param {() => void} [deps.onSoundOn] answers the sound being switched on
 * @param {() => void} [deps.onForget] before progress is reset or restored
 * @param {() => void} [deps.onForgotten] after it
 * @param {(kind: string, onBack: () => void) => () => void} [deps.layer] puts the settings on the back button
 * @param {() => void} [deps.onOpenSettings]
 * @param {() => void} [deps.onSettingsClosed]
 * @param {Record<string, any>} [deps.more] callbacks of the settings that a game gives another way, or has on top
 */
export function createAround({ back, reader, install, state, playing, sfx, createPrompts, createSettings, limits, store, crashAvailable, privacyPage, onSoundOn, onForget, onForgotten, layer, onOpenSettings, onSettingsClosed, more, }: {
    back: {
        push(kind: string, onBack: () => void): () => void;
    };
    reader: {
        speak(text: string): void;
        canSpeak(): boolean;
        hasVoice(): boolean;
        onVoices(listener: () => void): void;
    };
    install: {
        way(): any;
        offlineReady(): any;
        ask(): any;
        onChange(listener: () => void): any;
    };
    state: () => {
        readonly save: any;
        change(patch: any): void;
        keep(patch: any): void;
        store(): void;
        replace(next: any): void;
    };
    playing: () => boolean;
    sfx: (name: any, detail?: any) => void;
    createPrompts: (callbacks: any) => any;
    createSettings: (callbacks: any) => any;
    limits: {
        more(save: any): any;
        counts?: string;
    };
    store: {
        exportSave: any;
        importSave(text: string): {
            status: string;
            save?: any;
        };
        resetProgress(save: any): any;
        storageWorks: any;
    };
    crashAvailable: () => boolean;
    privacyPage?: () => string;
    onSoundOn?: () => void;
    onForget?: () => void;
    onForgotten?: () => void;
    layer?: (kind: string, onBack: () => void) => () => void;
    onOpenSettings?: () => void;
    onSettingsClosed?: () => void;
    more?: Record<string, any>;
}): {
    prompts: any;
    choose: (patch: any) => void;
    giveExtraTime: () => void;
    moreTime: (granted: () => void) => void;
    tired: (again: () => void) => void;
    allow: (go: () => void) => void;
    mountSettings: () => any;
    openSettings: (name: "settings" | "grownups" | "language", options?: {
        part?: string;
    }) => void;
    warnUnsaved: () => boolean;
    askAboutCrash: () => void;
    crashed(): void;
    /** Playing without answering the question about sound is a no: it comes once. */
    noIfUnasked(): void;
    /** A new version of the game is there. */
    newVersion(): void;
    readonly updateReady: boolean;
};
