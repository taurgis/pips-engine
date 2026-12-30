export function createCrashReports(_config: any): {
    available: () => boolean;
    options: () => {};
    set: (_on: boolean) => Promise<boolean>;
    watch: (_options: any) => () => void;
};
export function isGameCrash(_error: unknown, _filename?: string, _origin?: string): boolean;
export function scrubEvent(_event: any): any;
export function createInstall(_platform: any): {
    way: () => "installed" | "prompt" | "ios" | "browser";
    offlineReady: () => boolean;
    ask: () => Promise<void>;
    onChange: (_listener: () => void) => void;
};
export const UPDATE_CHECK_MS: number;
export function requestPersistentStorage(_nav: any): Promise<boolean>;
export function startUpdates(_options: any, _platform: any): {
    applyUpdate: () => void;
    makeRoom: () => boolean;
};
export const linksOut: false;
