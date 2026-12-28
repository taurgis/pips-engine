/**
 * @param {unknown} error
 * @param {string} game its name, for the console
 * @param {(key: string) => unknown} [notice] the game's own `showNotice`
 */
export function showStartupError(error: unknown, game: string, notice?: (key: string) => unknown): void;
