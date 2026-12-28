/**
 * @param {Object} [platform] the browser, or stand-ins in a test
 * @returns {{ way(): InstallWay, offlineReady(): boolean,
 *             ask(): Promise<void>, onChange(listener: () => void): void }}
 */
export function createInstall({ win, nav }?: any): {
    way(): InstallWay;
    offlineReady(): boolean;
    ask(): Promise<void>;
    onChange(listener: () => void): void;
};
/**
 * what the corner says about putting the game on the device
 */
export type InstallWay = "installed" | "prompt" | "ios" | "browser";
