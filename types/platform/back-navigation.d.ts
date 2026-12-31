/**
 * Create a central back-navigation stack synchronized with `window.history`.
 *
 * @param {object} [options]
 * @param {Window|object} [options.win] window-like EventTarget (`addEventListener`/`removeEventListener`)
 * @param {History|object} [options.history] history-like object (`state`, `pushState`, `replaceState`, `go`)
 * @param {(fn: () => void, ms: number) => any} [options.setTimer] injectable for tests
 * @param {(id: any) => void} [options.clearTimer]
 */
export function createBackNavigation(options?: {
    win?: Window | object;
    history?: History | object;
    setTimer?: (fn: () => void, ms: number) => any;
    clearTimer?: (id: any) => void;
}): {
    push: (kind: string, onBack: () => void) => () => boolean;
    replaceTop: (kind: string, onBack: () => void) => () => boolean;
    clear: () => void;
    readonly depth: number;
    readonly top: {
        id: string;
        kind: string;
        onBack: () => void;
    };
    dispose(): void;
};
/**
 * @file The device's back button and back swipe.
 *
 * Every open layer (a screen, a dialog) pushes an entry here, mirrored onto
 * `window.history`. Back closes the top one.
 *
 * - At the start screen there is no extra history entry, so back leaves the app.
 * - No URL is ever passed to the history, so the address stays as it is.
 * - Closing a layer from the game calls `history.go`; the `popstate` that
 *   follows is ignored, also when another layer opens in the same moment.
 * - `history.go` answers later. Until it has, the history is left alone: a
 *   layer that opens in between gets its entry when the answer is there.
 * - Forward to a layer that was closed bounces back, so nothing behind the
 *   grown-ups' sum opens again.
 */
export const NAV_STATE_KEY: "__pipNav";
